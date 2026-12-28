import "server-only";

import { createHash } from "node:crypto";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import { getGuestSession } from "@/lib/auth/guest-session";
import { getReservationId } from "@/modules/reservations/services/reservations.service";
import type { CardFormDetails } from "../types/cardForm.types";
import type { PaymentProgress } from "../types/payment.types";

type CardCharge = { token: string; amount: number; quoteId: string | null };

const bookingPath = (reservationId: string, action: string) =>
  `reservations/${encodeURIComponent(reservationId)}/${action}`;

const keyOf = (token: string) => `frontdesk-${createHash("sha256").update(token).digest("hex").slice(0, 40)}`;

export async function getCardForm(code: string): Promise<CardFormDetails> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "getCardForm",
    pmsApi.post<PmsEnvelope<Omit<CardFormDetails, "nameOnCard">>>(bookingPath(reservationId, "card-sessions"), {}),
  );
  const session = await getGuestSession();
  return { ...data, nameOnCard: session?.guest?.fullName ?? "" };
}

export async function startCardPayment(code: string, { token, amount, quoteId }: CardCharge): Promise<PaymentProgress> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "startCardPayment",
    pmsApi.post<PmsEnvelope<PaymentProgress>>(
      bookingPath(reservationId, "card-payments"),
      { token, amount, ...(quoteId ? { chargeQuoteId: quoteId } : {}) },
      { headers: { "Idempotency-Key": keyOf(token) } },
    ),
  );
  return data;
}

export async function getPaymentProgress(code: string, paymentId: string): Promise<PaymentProgress> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "getPaymentProgress",
    pmsApi.get<PmsEnvelope<PaymentProgress>>(bookingPath(reservationId, "payment-progress"), {
      params: { paymentId },
    }),
  );
  return data;
}
