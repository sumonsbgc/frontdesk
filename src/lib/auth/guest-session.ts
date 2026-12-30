import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import {
  CART_COOKIE,
  COOKIE_OPTIONS,
  EXPIRED_COOKIE,
  PENDING_COOKIE,
  PENDING_SIGN_IN_SECONDS,
  SELECTED_COOKIE,
  SESSION_COOKIE,
  TOKEN_COOKIE,
} from "./constants";
import { nowInSeconds, seal, unseal } from "./signed";
import type { GuestSession, PendingSignIn } from "./types";

const CONFIRMATION_CODE = /^[A-Za-z0-9-]{1,32}$/;

export async function startGuestSession(
  token: string,
  expiresAtIso: string,
  session: GuestSession,
  selected: string | null,
): Promise<void> {
  const expiresAt = Math.floor(new Date(expiresAtIso).getTime() / 1000);
  const maxAge = Math.max(expiresAt - nowInSeconds(), 60);
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, { ...COOKIE_OPTIONS, maxAge });
  jar.set(SESSION_COOKIE, seal(session, expiresAt), { ...COOKIE_OPTIONS, maxAge });
  jar.set(PENDING_COOKIE, "", EXPIRED_COOKIE);
  if (selected) jar.set(SELECTED_COOKIE, selected, { ...COOKIE_OPTIONS, maxAge });
  else jar.set(SELECTED_COOKIE, "", EXPIRED_COOKIE);
}

export async function endGuestSession(): Promise<void> {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, "", EXPIRED_COOKIE);
  jar.set(SESSION_COOKIE, "", EXPIRED_COOKIE);
  jar.set(SELECTED_COOKIE, "", EXPIRED_COOKIE);
  jar.set(CART_COOKIE, "", EXPIRED_COOKIE);
}

const QUOTE_ID = /^[a-f0-9]{24}$/;

export async function rememberCart(code: string, quoteId: string): Promise<void> {
  if (!CONFIRMATION_CODE.test(code) || !QUOTE_ID.test(quoteId)) return;
  const jar = await cookies();
  jar.set(CART_COOKIE, `${code.toUpperCase()}:${quoteId}`, COOKIE_OPTIONS);
}

export async function forgetCart(paidQuoteId?: string): Promise<void> {
  const jar = await cookies();
  const savedQuoteId = jar.get(CART_COOKIE)?.value.split(":")[1];
  if (paidQuoteId && savedQuoteId !== paidQuoteId) return;
  jar.set(CART_COOKIE, "", EXPIRED_COOKIE);
}

export async function getCartId(code: string): Promise<string | null> {
  const jar = await cookies();
  const [owner, quoteId] = (jar.get(CART_COOKIE)?.value ?? "").split(":");
  return owner === code.toUpperCase() && QUOTE_ID.test(quoteId ?? "") ? quoteId! : null;
}

export async function selectReservation(code: string): Promise<boolean> {
  if (!CONFIRMATION_CODE.test(code)) return false;
  const jar = await cookies();
  jar.set(SELECTED_COOKIE, code, COOKIE_OPTIONS);
  return true;
}

export async function getSelectedReservation(): Promise<string | null> {
  const jar = await cookies();
  const code = jar.get(SELECTED_COOKIE)?.value ?? "";
  return CONFIRMATION_CODE.test(code) ? code : null;
}

export const getGuestSession = cache(async (): Promise<GuestSession | null> => {
  const jar = await cookies();
  if (!jar.get(TOKEN_COOKIE)?.value) return null;
  await io();
  return unseal<GuestSession>(jar.get(SESSION_COOKIE)?.value);
});

export async function getGuestToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(TOKEN_COOKIE)?.value ?? null;
}

export async function rememberPendingSignIn(pending: PendingSignIn): Promise<void> {
  const jar = await cookies();
  jar.set(PENDING_COOKIE, seal(pending, nowInSeconds() + PENDING_SIGN_IN_SECONDS), {
    ...COOKIE_OPTIONS,
    maxAge: PENDING_SIGN_IN_SECONDS,
  });
}

export async function getPendingSignIn(): Promise<PendingSignIn | null> {
  const jar = await cookies();
  await io();
  return unseal<PendingSignIn>(jar.get(PENDING_COOKIE)?.value);
}

export async function forgetPendingSignIn(): Promise<void> {
  const jar = await cookies();
  jar.set(PENDING_COOKIE, "", EXPIRED_COOKIE);
}
