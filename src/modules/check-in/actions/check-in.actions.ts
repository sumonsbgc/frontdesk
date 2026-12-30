"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { CartLine } from "@/modules/cart/types";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { payHref } from "@/modules/payment/utils/payHref";
import { cartContents, getCart, previewQuote, saveCart, type QuotePreview } from "@/modules/cart/services/cart.service";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import { depositHref } from "@/modules/deposit/depositHref";
import { canChangeCheckInItems, changedAnswers, checkInExtras, checkInItemIds, depositToHold, extraItems, extrasOffer, fitSelection, protectionItem, selectedItems, waiverInstead } from "../extras";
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
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInStep, DocumentType, ExtraItem, ExtrasSelection } from "../types";

const MAX_LINES = 10;
const PAY_LATER_FIRST = "Your order has a Pay Later plan. Pay for it or remove it first, then come back to pay for these items.";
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

type Cart = Awaited<ReturnType<typeof getCart>>;

async function fillCart(code: string, cart: Cart, items: ExtraItem[], replacing = new Set<string>()): Promise<number> {
  const current = cartContents(cart);
  if (current.payLater) {
    throw new AppError(ErrorCode.CONFLICT, PAY_LATER_FIRST);
  }

  const lines = items.map((item) => item.line);
  const added = new Set(lines.map((line) => line.itemId));
  const merged = [...current.lines.filter((line) => !added.has(line.itemId) && !replacing.has(line.itemId)), ...lines];
  if (merged.length > MAX_LINES) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, `Your order can hold ${MAX_LINES} items. Remove some from your order, then try again.`);
  }
  await saveCart(code, { ...current, lines: merged });
  return lines.length;
}

async function addExtrasToCart(code: string, checkIn: ApiCheckIn): Promise<number> {
  const [addOns, reservation, cart] = await Promise.all([getAddOns(), getReservation(code), getCart(code)]);
  const items = checkIn.form === "full" ? extraItems(checkIn.answers, checkInExtras(addOns, reservation, cart?.accommodation?.nights_added ?? 0), checkIn) : [];
  if (items.length === 0) return 0;

  const protection = protectionItem(checkIn.answers, checkIn);
  try {
    return await fillCart(code, cart, items);
  } catch (error) {
    const canPayProtectionAlone = protection !== null && items.length > 1 && error instanceof AppError && error.code === ErrorCode.VALIDATION_FAILED;
    if (!canPayProtectionAlone) throw error;
    return fillCart(code, cart, [protection]);
  }
}

const previewLinesSchema = z
  .array(z.object({ itemId: z.string().regex(/^[a-f0-9]{24}$/), quantity: z.number().int().min(1).max(9999).nullable() }))
  .min(1)
  .max(MAX_LINES);

export async function previewExtrasTaxAction(code: string, lines: CartLine[]): Promise<ActionResult<QuotePreview>> {
  const parsed = z.object({ code: codeSchema, lines: previewLinesSchema }).safeParse({ code, lines });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await previewQuote(parsed.data.code, parsed.data.lines) };
  } catch (error) {
    return toFailure(error);
  }
}

const selectionSchema = z.object({ protection: z.enum(["waiver", "deposit"]).nullable(), early_check_in: z.boolean(), late_check_out: z.boolean(), pets: z.array(z.object({ type: z.string().max(60).nullable() })).max(20) });

export async function saveCheckInItemsAction(code: string, selection: ExtrasSelection): Promise<ActionResult<NextPage>> {
  const parsed = z.object({ code: codeSchema, selection: selectionSchema }).safeParse({ code, selection });
  if (!parsed.success) return toInvalidInput(parsed.error);
  const booking = parsed.data.code;

  try {
    const [checkIn, addOns, reservation, cart] = await Promise.all([getCheckIn(booking), getAddOns(), getReservation(booking), getCart(booking)]);
    const extras = checkInExtras(addOns, reservation, cart?.accommodation?.nights_added ?? 0);
    if (!canChangeCheckInItems(checkIn, extras)) {
      throw new AppError(ErrorCode.CONFLICT, "Your check-in items can't be changed now. Please call the front desk.");
    }

    const offer = extrasOffer(extras, checkIn);
    const chosen = fitSelection(parsed.data.selection, offer);
    if (chosen.pets.some((pet) => !pet.type || !checkIn.pet_types.includes(pet.type))) throw new AppError(ErrorCode.VALIDATION_FAILED, "Choose a type for each pet.");
    const items = selectedItems(chosen, extras, checkIn);
    const replaced = checkInItemIds(extras, checkIn);
    if (items.length > 0 || cartContents(cart).lines.some((line) => replaced.has(line.itemId))) await fillCart(booking, cart, items, replaced);
    if (checkIn.editable.includes("protection")) await updateCheckIn(booking, changedAnswers(chosen, offer));

    const next = chosen.protection === "deposit" ? depositHref(booking) : items.length > 0 ? payHref(booking, { fromCheckIn: true }) : checkInPath(booking);
    return { ok: true, data: { next, extras: items.length } };
  } catch (error) {
    return toFailure(error);
  } finally {
    refresh(booking);
  }
}

export async function payWaiverInsteadAction(code: string): Promise<ActionResult<NextPage>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const [checkIn, cart] = await Promise.all([getCheckIn(parsed.data), getCart(parsed.data)]);
    const waiver = checkIn.open ? waiverInstead(checkIn) : null;
    if (!waiver) throw new AppError(ErrorCode.CONFLICT, "The damage waiver can't be added to this booking. Please call the front desk.");

    const current = cartContents(cart);
    if (current.payLater) throw new AppError(ErrorCode.CONFLICT, PAY_LATER_FIRST);
    await saveCart(parsed.data, { ...current, lines: [...current.lines.filter((line) => line.itemId !== waiver.line.itemId), waiver.line] });
    return { ok: true, data: { next: payHref(parsed.data, { fromCheckIn: true }), extras: 1 } };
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
    if (checkIn.form === "full" && depositToHold(checkIn.answers, checkIn)) return { ok: true, data: { next: depositHref(parsed.data.code), extras } };
    return { ok: true, data: { next: extras > 0 ? payHref(parsed.data.code, { fromCheckIn: true }) : done, extras } };
  } catch {
    return { ok: true, data: { next: `${done}&extras=failed`, extras: 0 } };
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
