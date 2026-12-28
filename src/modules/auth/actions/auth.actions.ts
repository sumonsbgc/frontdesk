"use server";

import { redirect } from "next/navigation";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { SIGN_IN_PATH } from "@/lib/auth/constants";
import {
  endGuestSession,
  forgetPendingSignIn,
  getGuestSession,
  getPendingSignIn,
  rememberPendingSignIn,
  selectReservation,
} from "@/lib/auth/guest-session";
import { checkInPath, reservationPath } from "@/lib/auth/paths";
import type { GuestSession } from "@/lib/auth/types";
import {
  confirmationCodeSchema,
  emailSchema,
  oneTimeCodeSchema,
  type ConfirmationCodeInput,
  type EmailInput,
} from "../schemas/signIn.schemas";
import { revokeGuestToken, sendEmailCode, signInWithConfirmationCode, verifyEmailCode } from "../services/auth.service";
import { landingPath, openSession } from "../services/session.service";
import type { ApiBookingSignedIn } from "../types";

const VERIFY_PATH = "/verify";
const PENDING_EXPIRED = "Your sign-in timed out. Start again.";
const LINK_CODE = /^[A-Za-z0-9_-]{4,40}$/;

function verifyPath(next?: string | null): string {
  return next ? `${VERIFY_PATH}?next=${encodeURIComponent(next)}` : VERIFY_PATH;
}

function sameBooking(a: string | null, b: string): boolean {
  return a !== null && a.toUpperCase() === b.toUpperCase();
}

function bookingLandingPath(signedIn: ApiBookingSignedIn, code: string): string {
  return signedIn.check_in.open && !signedIn.check_in.submitted ? checkInPath(code) : reservationPath(code);
}

async function signOutPrevious(): Promise<void> {
  if (await getGuestSession()) await revokeGuestToken().catch(() => null);
}

async function openBooking(code: string): Promise<string> {
  const { data } = await signInWithConfirmationCode(code);
  const booked = data.scope.reservation ?? code;
  await signOutPrevious();
  await openSession(data);
  await selectReservation(booked);
  return bookingLandingPath(data, booked);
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

export async function signInWithBooking(input: ConfirmationCodeInput, next?: string | null): Promise<ActionResult> {
  const parsed = confirmationCodeSchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  let destination: string;
  try {
    destination = await openBooking(parsed.data.confirmationCode);
  } catch (error) {
    return toFailure(error);
  }
  redirect(next && destination === reservationPath(parsed.data.confirmationCode) ? landingPath(next) : destination);
}

export type CodeFormState = ActionResult<null> | null;

export async function submitSignInCode(_previous: CodeFormState, form: FormData): Promise<CodeFormState> {
  const parsed = oneTimeCodeSchema.safeParse({ code: form.get("code") });
  if (!parsed.success) return toInvalidInput(parsed.error);

  let destination: string;
  try {
    const pending = await getPendingSignIn();
    if (!pending) throw new AppError(ErrorCode.VALIDATION_FAILED, PENDING_EXPIRED);

    const { data } = await verifyEmailCode(pending.email, parsed.data.code);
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
    if (!pending) throw new AppError(ErrorCode.VALIDATION_FAILED, PENDING_EXPIRED);

    await sendEmailCode(pending.email);
    await rememberPendingSignIn(pending);
    return { ok: true, data: undefined };
  } catch (error) {
    return toFailure(error);
  }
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

const CLOSED_LINK_CODES = new Set<ErrorCode>([ErrorCode.NOT_FOUND, ErrorCode.VALIDATION_FAILED]);

function isClosedLink(error: unknown): boolean {
  return error instanceof AppError && CLOSED_LINK_CODES.has(error.code);
}

function signInForLink(code: string, notice: "link-closed" | "unavailable"): string {
  return `${SIGN_IN_PATH}?${new URLSearchParams({ confirmation_code: code, notice }).toString()}`;
}

function sessionCovers(session: GuestSession | null, code: string): boolean {
  if (!session) return false;
  return session.scope.reservation === null || sameBooking(session.scope.reservation, code);
}

export async function openCheckInLink(code: string): Promise<void> {
  if (!LINK_CODE.test(code)) redirect(SIGN_IN_PATH);

  if (sessionCovers(await getGuestSession(), code)) {
    await selectReservation(code);
    redirect(checkInPath(code));
  }

  let destination: string;
  try {
    destination = await openBooking(code);
  } catch (error) {
    if (!isClosedLink(error)) redirect(signInForLink(code, "unavailable"));
    await signOutPrevious();
    await endGuestSession();
    destination = signInForLink(code, "link-closed");
  }
  redirect(destination);
}
