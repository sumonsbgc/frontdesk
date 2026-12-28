import "server-only";

import { callPmsApi } from "@/lib/http/callPmsApi";
import { pmsApi } from "@/lib/http/pmsApi";
import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import type { PmsEnvelope } from "@/lib/http/types";
import type { ApiChargeQuote } from "@/modules/cart/types";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { CardPaymentStart } from "../types/payment.types";

const UNAVAILABLE = "Card payments are unavailable right now. Try again shortly.";

async function createPaymentIntent(
  code: string,
  body: Record<string, unknown>,
  idempotencyKey: (reservationId: string) => string,
) {
  const reservation = await getReservation(code);
  const { data } = await callPmsApi(
    "createPaymentIntent",
    pmsApi.post<PmsEnvelope<CardPaymentStart>>(
      `reservations/${encodeURIComponent(reservation.id)}/payment-intents`,
      body,
      { headers: { "Idempotency-Key": idempotencyKey(reservation.id) } },
    ),
  );
  if (!data.client_secret || !data.publishable_key) throw new AppError(ErrorCode.SERVICE_UNAVAILABLE, UNAVAILABLE);
  return data;
}

export function startCartPayment(code: string, cart: ApiChargeQuote): Promise<CardPaymentStart> {
  return createPaymentIntent(
    code,
    { amount: cart.totals.due_now, chargeQuoteId: cart.id },
    () => `frontdesk-cart-${cart.id}`,
  );
}

export async function confirmCardPayment(code: string, paymentId: string): Promise<void> {
  const reservation = await getReservation(code);
  await callPmsApi(
    "confirmCardPayment",
    pmsApi.post<PmsEnvelope<unknown>>(
      `reservations/${encodeURIComponent(reservation.id)}/payments/${encodeURIComponent(paymentId)}/confirm`,
      {},
    ),
  );
}

export function startBalancePayment(code: string, amount: number, attempt: string): Promise<CardPaymentStart> {
  return createPaymentIntent(code, { amount }, (reservationId) => `frontdesk-balance-${reservationId}-${attempt}`);
}
