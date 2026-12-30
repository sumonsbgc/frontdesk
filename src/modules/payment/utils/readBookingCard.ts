import type { CardReading, CardSession } from "../types/cardForm.types";
import type { CardPaymentDetails } from "../types/payment.types";
import type { OpenedCardForm } from "./guestyCardForm";
import { readCardToken } from "./readCardToken";

const NOT_READY = "The card form isn't ready yet. Please try again in a moment.";

export async function readBookingCard(
  form: OpenedCardForm | null,
  { listing_id: listingId, reservation_id: reservationId }: CardSession,
  { amount, currency }: CardPaymentDetails,
): Promise<CardReading> {
  if (!form || !listingId || !reservationId) return { token: null, problem: NOT_READY };
  return readCardToken(() =>
    form.submit({ amount, currency, listingId, reservationId, apiVersion: "v3", method: "verify" }),
  );
}
