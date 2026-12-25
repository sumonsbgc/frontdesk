"use server";

import { redirect } from "next/navigation";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { GUEST_HOME_PATH, SIGN_IN_PATH } from "@/lib/auth/constants";
import {
  endGuestSession,
  forgetPendingSignIn,
  getGuestSession,
  getPendingSignIn,
  rememberPendingSignIn,
  selectReservation,
} from "@/lib/auth/guest-session";
import {
  confirmationCodeSchema,
  emailSchema,
  identitySchema,
  oneTimeCodeSchema,
  type ConfirmationCodeInput,
  type EmailInput,
  type IdentityInput,
} from "../schemas/signIn.schemas";
import {
  exchangeCheckInLink,
  revokeGuestToken,
  sendEmailCode,
  sendReservationCode,
  verifyEmailCode,
  verifyIdentity,
  verifyReservationCode,
} from "../services/auth.service";
import { landingPath, openSession } from "../services/session.service";

const VERIFY_PATH = "/verify";
const PENDING_EXPIRED = "Your sign-in timed out. Start again.";

function verifyPath(next?: string | null): string {
  return next ? `${VERIFY_PATH}?next=${encodeURIComponent(next)}` : VERIFY_PATH;
}

export async function requestEmailCode(input: EmailInput, next?: string | null): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    await sendEmailCode(parsed.data.email);
    await rememberPendingSignIn({ kind: "email", email: parsed.data.email });
  } catch (error) {
    return toFailure(error);
  }
  redirect(verifyPath(next));
}

export async function requestBookingAccess(input: ConfirmationCodeInput, next?: string | null): Promise<ActionResult> {
  const parsed = confirmationCodeSchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const { data } = await sendReservationCode(parsed.data.confirmationCode);
    await rememberPendingSignIn(
      data.channel === "email"
        ? { kind: "reservation", confirmationCode: data.confirmation_code, maskedEmail: data.masked_email ?? "" }
        : { kind: "identity", confirmationCode: data.confirmation_code },
    );
  } catch (error) {
    return toFailure(error);
  }
  redirect(verifyPath(next));
}

export type CodeFormState = ActionResult<null> | null;

export async function submitSignInCode(_previous: CodeFormState, form: FormData): Promise<CodeFormState> {
  const parsed = oneTimeCodeSchema.safeParse({ code: form.get("code") });
  if (!parsed.success) return toInvalidInput(parsed.error);

  let destination: string;
  try {
    const pending = await getPendingSignIn();
    if (!pending || pending.kind === "identity") throw new AppError(ErrorCode.VALIDATION_FAILED, PENDING_EXPIRED);

    const { data } =
      pending.kind === "email"
        ? await verifyEmailCode(pending.email, parsed.data.code)
        : await verifyReservationCode(pending.confirmationCode, parsed.data.code);
    await openSession(data);
    destination = landingPath(form.get("next")?.toString());
  } catch (error) {
    return toFailure(error);
  }
  redirect(destination);
}

export async function resendSignInCode(): Promise<ActionResult> {
  try {
    const pending = await getPendingSignIn();
    if (!pending || pending.kind === "identity") throw new AppError(ErrorCode.VALIDATION_FAILED, PENDING_EXPIRED);

    if (pending.kind === "email") await sendEmailCode(pending.email);
    else await sendReservationCode(pending.confirmationCode);
    await rememberPendingSignIn(pending);
    return { ok: true, data: undefined };
  } catch (error) {
    return toFailure(error);
  }
}

export async function submitIdentity(input: IdentityInput, next?: string | null): Promise<ActionResult> {
  const parsed = identitySchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  let destination: string;
  try {
    const pending = await getPendingSignIn();
    if (pending?.kind !== "identity") throw new AppError(ErrorCode.VALIDATION_FAILED, PENDING_EXPIRED);

    const { data } = await verifyIdentity(pending.confirmationCode, parsed.data.lastName, parsed.data.checkIn);
    await openSession(data);
    destination = landingPath(next);
  } catch (error) {
    return toFailure(error);
  }
  redirect(destination);
}

export async function startOver(): Promise<void> {
  await forgetPendingSignIn();
  redirect(SIGN_IN_PATH);
}

export async function signOut(): Promise<void> {
  await revokeGuestToken().catch(() => null);
  await endGuestSession();
  redirect(SIGN_IN_PATH);
}

const LINK_TOKEN_LENGTH = 48;
const LINK_CODE = /^[A-Za-z0-9_-]{4,40}$/;

function checkInPathFor(code: string): string {
  return `${GUEST_HOME_PATH}/${encodeURIComponent(code)}/check-in`;
}

function signInForLink(code: string, notice?: string): string {
  const query = new URLSearchParams({ code, next: checkInPathFor(code) });
  if (notice) query.set("notice", notice);
  return `${SIGN_IN_PATH}?${query.toString()}`;
}

function sameBooking(a: string | null, b: string): boolean {
  return a !== null && a.toUpperCase() === b.toUpperCase();
}

async function signedInFromLink(code: string, token: string | null): Promise<"opened" | "used" | "none"> {
  if (!token || token.length !== LINK_TOKEN_LENGTH) return "none";
  try {
    const { data } = await exchangeCheckInLink(token);
    if (!sameBooking(data.scope.reservation, code)) return "used";
    await openSession(data);
    return "opened";
  } catch {
    return "used";
  }
}

export async function openCheckInLink(code: string, token: string | null): Promise<void> {
  if (!LINK_CODE.test(code)) redirect(SIGN_IN_PATH);

  if (await getGuestSession()) {
    await selectReservation(code);
    redirect(checkInPathFor(code));
  }

  const link = await signedInFromLink(code, token);
  if (link === "opened") {
    await selectReservation(code);
    redirect(checkInPathFor(code));
  }

  redirect(signInForLink(code, link === "used" ? "link-used" : undefined));
}
