"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { forgetCart } from "@/lib/auth/guest-session";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { fetchReservationFresh, getReservation } from "@/modules/reservations/services/reservations.service";
import { payLaterDue } from "../payLater";
import { getCart, getQuoteStatus, startBalancePayment, startCardPayment } from "../services/cart.service";
import type { CardPaymentSession } from "../types";

const POLL_ATTEMPTS = 6;
const POLL_DELAY_MS = 1500;

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const quoteIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That cart could not be found.");

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type PaymentMode = "cart" | "balance";

export async function startCardPaymentAction(code: string, mode: PaymentMode = "cart"): Promise<ActionResult<CardPaymentSession>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    if (mode === "balance") {
      const reservation = await getReservation(parsed.data);
      const amount = payLaterDue(reservation);
      if (amount <= 0) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "There is nothing left to pay for your extra night." };
      const intent = await startBalancePayment(parsed.data, amount, crypto.randomUUID());
      return {
        ok: true,
        data: {
          quoteId: null,
          clientSecret: intent.client_secret!,
          publishableKey: intent.publishable_key!,
          mode: intent.mode,
          amount,
          currency: reservation.currency.toUpperCase(),
        },
      };
    }
    const cart = await getCart(parsed.data);
    if (!cart) {
      return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Your cart is empty or has expired. Add your items again." };
    }
    const intent = await startCardPayment(parsed.data, cart);
    return {
      ok: true,
      data: {
        quoteId: cart.id,
        clientSecret: intent.client_secret!,
        publishableKey: intent.publishable_key!,
        mode: intent.mode,
        amount: cart.totals.due_now,
        currency: cart.currency.toUpperCase(),
      },
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function finishBalancePaymentAction(code: string): Promise<ActionResult<{ added: boolean }>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);

  try {
    let added = false;
    for (let attempt = 0; attempt < POLL_ATTEMPTS && !added; attempt++) {
      if (attempt > 0) await wait(POLL_DELAY_MS);
      added = (await fetchReservationFresh(parsedCode.data)).pay_later?.plan?.status !== "active";
    }
    return { ok: true, data: { added } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
  }
}

export async function finishCardPaymentAction(code: string, quoteId: string): Promise<ActionResult<{ added: boolean }>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);
  const parsedQuote = quoteIdSchema.safeParse(quoteId);
  if (!parsedQuote.success) return toInvalidInput(parsedQuote.error);

  try {
    let added = false;
    for (let attempt = 0; attempt < POLL_ATTEMPTS && !added; attempt++) {
      if (attempt > 0) await wait(POLL_DELAY_MS);
      added = (await getQuoteStatus(parsedCode.data, parsedQuote.data)) === "committed";
    }
    await forgetCart();
    return { ok: true, data: { added } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
  }
}
