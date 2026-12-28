"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { CartLine } from "@/modules/cart/types";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { cartContents, getCart, saveCart } from "@/modules/cart/services/cart.service";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import { checkInExtras, extraItems, protectionItem } from "../extras";
import {
  discardCheckInDocument,
  downloadCheckInAgreement,
  getCheckIn,
  getCheckInDocument,
  saveCheckInDraft,
  submitCheckIn,
  updateCheckIn,
  uploadCheckInDocument,
  applyCheckInDocumentType,
} from "../services/check-in.service";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInStep, DocumentType } from "../types";

const MAX_LINES = 10;
const MAYBE_SUBMITTED = new Set<ErrorCode>([
  ErrorCode.CONFLICT,
  ErrorCode.NETWORK_ERROR,
  ErrorCode.REQUEST_TIMEOUT,
  ErrorCode.SERVICE_UNAVAILABLE,
  ErrorCode.INVALID_RESPONSE,
  ErrorCode.SERVER_ERROR,
]);

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const documentIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That ID could not be found.");
const stepSchema = z.enum(["details", "agreement", "document", "protection", "review"]);
const typeSchema = z.enum(["passport", "driving_license", "id_card"], "Choose the type of ID you are uploading.");
const signatureSchema = z.string().max(700_000, "The signature image is too large. Clear it and sign again.");
const MAX_DOCUMENT_BYTES = 10_485_760;
const DOCUMENT_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|pdf)$/i;

const answersSchema = z.record(z.string(), z.unknown()).refine((value) => JSON.stringify(value).length < 40_000, "Your answers are too long.");

function refresh(code: string) {
  revalidatePath(GUEST_HOME_PATH, "layout");
  revalidatePath(`${GUEST_HOME_PATH}/${encodeURIComponent(code)}`);
}

export async function saveCheckInDraftAction(code: string, answers: CheckInAnswers, signature: string | null | undefined, step: CheckInStep): Promise<ActionResult> {
  const parsed = z.object({ code: codeSchema, answers: answersSchema, signature: signatureSchema.nullish(), step: stepSchema }).safeParse({ code, answers, signature, step });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    await saveCheckInDraft(parsed.data.code, answers, signature, parsed.data.step);
    return { ok: true, data: undefined };
  } catch (error) {
    return toFailure(error);
  }
}

type NextPage = { next: string; extras: number };

function checkInPath(code: string): string {
  return `${GUEST_HOME_PATH}/${encodeURIComponent(code)}/check-in`;
}

async function submitOnce(code: string, answers: CheckInAnswers, signature: string | null): Promise<ApiCheckIn> {
  try {
    return await submitCheckIn(code, answers, signature);
  } catch (error) {
    if (!(error instanceof AppError) || !MAYBE_SUBMITTED.has(error.code)) throw error;
    const current = await getCheckIn(code).catch(() => null);
    if (current?.status !== "submitted") throw error;
    return current;
  }
}

async function addExtrasToCart(code: string, checkIn: ApiCheckIn): Promise<number> {
  const [addOns, reservation, cart] = await Promise.all([getAddOns(), getReservation(code), getCart(code)]);
  const items = checkIn.form === "full" ? extraItems(checkIn.answers, checkInExtras(addOns, reservation, cart?.accommodation?.nights_added ?? 0), checkIn) : [];
  if (items.length === 0) return 0;

  const current = cartContents(cart);
  if (current.payLater) {
    throw new AppError(ErrorCode.CONFLICT, "Your order has a Pay Later plan. Pay for it or remove it first, then come back to pay for these items.");
  }

  const fill = async (lines: CartLine[]) => {
    const added = new Set(lines.map((line) => line.itemId));
    const merged = [...current.lines.filter((line) => !added.has(line.itemId)), ...lines];
    if (merged.length > MAX_LINES) {
      throw new AppError(ErrorCode.VALIDATION_FAILED, `Your order can hold ${MAX_LINES} items. Remove some from your order, then try again.`);
    }
    await saveCart(code, { ...current, lines: merged });
    return lines.length;
  };

  const protection = protectionItem(checkIn.answers, checkIn);
  try {
    return await fill(items.map((item) => item.line));
  } catch (error) {
    const canPayProtectionAlone = protection !== null && items.length > 1 && error instanceof AppError && error.code === ErrorCode.VALIDATION_FAILED;
    if (!canPayProtectionAlone) throw error;
    return fill([protection.line]);
  }
}

export async function payCheckInExtrasAction(code: string): Promise<ActionResult<NextPage>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const checkIn = await getCheckIn(parsed.data);
    const extras = checkIn.status === "submitted" ? await addExtrasToCart(parsed.data, checkIn) : 0;
    return { ok: true, data: { next: extras > 0 ? `${PAYMENT_PATH}?from=check-in` : checkInPath(parsed.data), extras } };
  } catch (error) {
    return toFailure(error);
  } finally {
    refresh(parsed.data);
  }
}

export async function submitCheckInAction(code: string, answers: CheckInAnswers, signature: string | null): Promise<ActionResult<NextPage>> {
  const parsed = z.object({ code: codeSchema, answers: answersSchema, signature: signatureSchema.nullable() }).safeParse({ code, answers, signature });
  if (!parsed.success) return toInvalidInput(parsed.error);

  let checkIn: ApiCheckIn;
  try {
    checkIn = await submitOnce(parsed.data.code, answers, signature);
  } catch (error) {
    return toFailure(error);
  } finally {
    refresh(parsed.data.code);
  }

  const done = `${checkInPath(parsed.data.code)}?checkin=done`;

  try {
    const extras = await addExtrasToCart(parsed.data.code, checkIn);
    return { ok: true, data: { next: extras > 0 ? `${PAYMENT_PATH}?from=check-in` : done, extras } };
  } catch {
    return { ok: true, data: { next: `${done}&extras=failed`, extras: 0 } };
  } finally {
    refresh(parsed.data.code);
  }
}

export async function updateCheckInAction(code: string, answers: CheckInAnswers): Promise<ActionResult<ApiCheckIn>> {
  const parsed = z.object({ code: codeSchema, answers: answersSchema }).safeParse({ code, answers });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await updateCheckIn(parsed.data.code, answers) };
  } catch (error) {
    return toFailure(error);
  } finally {
    refresh(parsed.data.code);
  }
}

export async function refreshCheckInDocumentAction(code: string): Promise<ActionResult<CheckInDocument | null>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await getCheckInDocument(parsed.data) };
  } catch (error) {
    return toFailure(error);
  }
}

export async function applyCheckInDocumentTypeAction(code: string, documentId: string, type: DocumentType): Promise<ActionResult<CheckInDocument | null>> {
  const parsed = z.object({ code: codeSchema, documentId: documentIdSchema, type: typeSchema }).safeParse({ code, documentId, type });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await applyCheckInDocumentType(parsed.data.code, parsed.data.documentId, parsed.data.type) };
  } catch (error) {
    return toFailure(error);
  }
}

export async function discardCheckInDocumentAction(code: string, documentId: string): Promise<ActionResult> {
  const parsed = z.object({ code: codeSchema, documentId: documentIdSchema }).safeParse({ code, documentId });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    await discardCheckInDocument(parsed.data.code, parsed.data.documentId);
    return { ok: true, data: undefined };
  } catch (error) {
    return toFailure(error);
  }
}

export async function uploadCheckInDocumentAction(code: string, formData: FormData): Promise<ActionResult<CheckInDocument>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);
  const parsedType = typeSchema.safeParse(formData.get("document_type"));
  if (!parsedType.success) return toInvalidInput(parsedType.error);

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Choose a photo or PDF of your ID." };
  if (!DOCUMENT_EXTENSIONS.test(file.name)) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Upload a JPG, PNG, WEBP, HEIC or PDF file." };
  if (file.size > MAX_DOCUMENT_BYTES) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "The file is larger than 10 MB." };

  try {
    return { ok: true, data: await uploadCheckInDocument(parsedCode.data, file, parsedType.data) };
  } catch (error) {
    return toFailure(error);
  }
}

export async function downloadCheckInAgreementAction(code: string): Promise<ActionResult<{ filename: string; base64: string }>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const bytes = await downloadCheckInAgreement(parsed.data);
    return { ok: true, data: { filename: `rental-agreement-${parsed.data}.pdf`, base64: Buffer.from(bytes).toString("base64") } };
  } catch (error) {
    return toFailure(error);
  }
}
