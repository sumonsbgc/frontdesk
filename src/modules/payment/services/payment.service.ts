import "server-only";

import { callPmsApi } from "@/lib/api/callPmsApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import { getGuestSession } from "@/lib/auth/guest-session";
import { getReservationId } from "@/modules/reservations/services/reservations.service";
import type { CardSession } from "../types/cardForm.types";
import type { PaymentAttempt, PaymentProgress } from "../types/payment.types";

type CardCharge = PaymentAttempt & { amount: number; quoteId: string | null };

const bookingPath = (reservationId: string, action: string) =>
  `reservations/${encodeURIComponent(reservationId)}/${action}`;

export async function getCardSession(code: string): Promise<CardSession> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "getCardSession",
    pmsApi.post<PmsEnvelope<Omit<CardSession, "nameOnCard">>>(bookingPath(reservationId, "card-sessions"), {}),
  );
  const session = await getGuestSession();
  return { ...data, nameOnCard: session?.guest?.fullName ?? "" };
}

export async function startCardPayment(
  code: string,
  { token, key, amount, quoteId }: CardCharge,
): Promise<PaymentProgress> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "startCardPayment",
    pmsApi.post<PmsEnvelope<PaymentProgress>>(
      bookingPath(reservationId, "card-payments"),
      { amount, ...(token ? { token } : {}), ...(quoteId ? { chargeQuoteId: quoteId } : {}) },
      { headers: { "Idempotency-Key": `frontdesk-${key}` } },
    ),
  );
  return data;
}

export async function getPaymentProgress(code: string, paymentId: string | null = null): Promise<PaymentProgress> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "getPaymentProgress",
    pmsApi.get<PmsEnvelope<PaymentProgress>>(bookingPath(reservationId, "payment-progress"), {
      params: paymentId ? { paymentId } : {},
    }),
  );
  return data;
}
