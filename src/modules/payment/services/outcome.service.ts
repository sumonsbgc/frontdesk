import "server-only";

import { unstable_rethrow } from "next/navigation";
import { getCartId } from "@/lib/auth/guest-session";
import { quoteTitles } from "@/modules/cart/quoteTitles";
import { fetchQuote } from "@/modules/cart/services/cart.service";
import { getReservation, getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import type { ApiReservation } from "@/modules/reservations/types";

const RECORD_ID = /^[a-f0-9]{24}$/;

export type OutcomeQuery = {
  balance: boolean;
  failed: boolean;
  paymentId: string | null;
  quoteId: string | null;
};

export type PaymentOutcome = {
  balance: boolean;
  state: "added" | "waiting" | "failed" | "refunded";
  code: string | null;
  items: string[];
  amount: number | null;
  currency: string;
  receipt: string | null;
};

export function recordId(value: string | string[] | undefined): string | null {
  return typeof value === "string" && RECORD_ID.test(value) ? value : null;
}

function balanceSettled(reservation: ApiReservation): boolean {
  const plan = reservation.pay_later?.plan;
  return Boolean(plan) && plan?.status !== "active";
}

async function loadOutcome(query: OutcomeQuery): Promise<PaymentOutcome | null> {
  const { selected } = await getSelectedBooking();
  if (!selected) return null;

  const code = selected.confirmation_code;
  const quoteId = query.balance ? null : (query.quoteId ?? (await getCartId(code)));
  const [reservation, quote] = await Promise.all([getReservation(code), quoteId ? fetchQuote(code, quoteId) : null]);
  const payment = reservation.payments.find((candidate) => candidate.id === query.paymentId) ?? null;
  const refunded = payment?.refund_state === "FULL";
  const added = query.balance ? balanceSettled(reservation) : quote?.status === "committed";

  return {
    balance: query.balance,
    state: query.failed ? "failed" : refunded ? "refunded" : added ? "added" : "waiting",
    code,
    items: quote ? quoteTitles(quote) : [],
    amount: payment?.amount ?? null,
    currency: (payment?.currency ?? reservation.currency).toUpperCase(),
    receipt: payment?.receipt_number ?? null,
  };
}

export async function getPaymentOutcome(query: OutcomeQuery): Promise<PaymentOutcome> {
  const fallback: PaymentOutcome = {
    balance: query.balance,
    state: query.failed ? "failed" : "waiting",
    code: null,
    items: [],
    amount: null,
    currency: "USD",
    receipt: null,
  };

  try {
    return (await loadOutcome(query)) ?? fallback;
  } catch (error) {
    unstable_rethrow(error);
    return fallback;
  }
}
