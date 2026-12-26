"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { forgetCart } from "@/lib/auth/guest-session";
import { getCart, getQuoteStatus } from "@/modules/cart/services/cart.service";
import { fetchReservationFresh, getReservation } from "@/modules/reservations/services/reservations.service";
import { confirmCardPayment, startBalancePayment, startCartPayment } from "../services/payment.service";
import type { CardPaymentSession, CardPaymentStart, PaymentMode } from "../types/payment.types";
import { payLaterDue } from "../utils/payLaterDue";

const POLL_ATTEMPTS = 6;
const POLL_DELAY_MS = 1500;

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const quoteIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That cart could not be found.");
const paymentIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That payment could not be found.");

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toSession(
  intent: CardPaymentStart,
  quoteId: string | null,
  amount: number,
  currency: string,
): CardPaymentSession {
  return {
    paymentId: intent.payment.id,
    quoteId,
    clientSecret: intent.client_secret!,
    publishableKey: intent.publishable_key!,
    mode: intent.mode,
    amount,
    currency: currency.toUpperCase(),
  };
}

async function confirmQuietly(code: string, paymentId: string): Promise<void> {
  try {
    await confirmCardPayment(code, paymentId);
  } catch {
    return;
  }
}

async function pollUntil(check: () => Promise<boolean>): Promise<boolean> {
  for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt++) {
    if (attempt > 0) await wait(POLL_DELAY_MS);
    if (await check()) return true;
  }
  return false;
}

async function startBalance(code: string): Promise<ActionResult<CardPaymentSession>> {
  const reservation = await getReservation(code);
  const amount = payLaterDue(reservation);
  if (amount <= 0)
    return {
      ok: false,
      code: ErrorCode.VALIDATION_FAILED,
      message: "There is nothing left to pay for your extra night.",
    };
  const intent = await startBalancePayment(code, amount, crypto.randomUUID());
  return { ok: true, data: toSession(intent, null, amount, reservation.currency) };
}

async function startCart(code: string): Promise<ActionResult<CardPaymentSession>> {
  const cart = await getCart(code);
  if (!cart)
    return {
      ok: false,
      code: ErrorCode.VALIDATION_FAILED,
      message: "Your cart is empty or has expired. Add your items again.",
    };
  const intent = await startCartPayment(code, cart);
  return { ok: true, data: toSession(intent, cart.id, cart.totals.due_now, cart.currency) };
}

export async function startCardPaymentAction(
  code: string,
  mode: PaymentMode = "cart",
): Promise<ActionResult<CardPaymentSession>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return mode === "balance" ? await startBalance(parsed.data) : await startCart(parsed.data);
  } catch (error) {
    return toFailure(error);
  }
}

export async function finishBalancePaymentAction(
  code: string,
  paymentId: string,
): Promise<ActionResult<{ added: boolean }>> {
  const parsed = z.object({ code: codeSchema, paymentId: paymentIdSchema }).safeParse({ code, paymentId });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    await confirmQuietly(parsed.data.code, parsed.data.paymentId);
    const added = await pollUntil(
      async () => (await fetchReservationFresh(parsed.data.code)).pay_later?.plan?.status !== "active",
    );
    return { ok: true, data: { added } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
  }
}

export async function finishCardPaymentAction(
  code: string,
  quoteId: string,
  paymentId: string,
): Promise<ActionResult<{ added: boolean }>> {
  const parsed = z
    .object({ code: codeSchema, quoteId: quoteIdSchema, paymentId: paymentIdSchema })
    .safeParse({ code, quoteId, paymentId });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    await confirmQuietly(parsed.data.code, parsed.data.paymentId);
    const added = await pollUntil(
      async () => (await getQuoteStatus(parsed.data.code, parsed.data.quoteId)) === "committed",
    );
    await forgetCart();
    return { ok: true, data: { added } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
  }
}
