import "server-only";

import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { callApi } from "@/lib/api/callApi";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { guestApi } from "@/lib/api/guestApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import { getSelectedReservation } from "@/lib/auth/guest-session";
import { checkInPath } from "@/lib/auth/paths";
import type {
  ApiArrival,
  ApiCoveredBooking,
  ApiPayment,
  ApiReservation,
  ApiReservationDocument,
  ApiReservationPayments,
  ApiReservationRow,
} from "../types";

const IDS_PER_CALL = 10;

const GUEST_PAYMENT_FIELDS = [
  "id",
  "kind",
  "status",
  "method",
  "amount",
  "refunded",
  "refund_state",
  "currency",
  "receipt_number",
  "paid_at",
  "created_at",
] as const;

const sameCode = (a: string, b: string) => a.toUpperCase() === b.toUpperCase();

function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );
}

function guestPayment(payment: ApiPayment): ApiPayment {
  return Object.fromEntries(GUEST_PAYMENT_FIELDS.map((field) => [field, payment[field]])) as unknown as ApiPayment;
}

const getCoveredBookings = cache(async (): Promise<ApiCoveredBooking[]> => {
  const { data } = await callApi(
    "getCoveredBookings",
    guestApi.get<PmsEnvelope<{ reservations: ApiCoveredBooking[] }>>("frontdesk/me"),
  );
  return data.reservations;
});

async function fetchDocuments(ids: string[]): Promise<ApiReservationDocument[]> {
  const batches = await Promise.all(
    chunk(ids, IDS_PER_CALL).map(async (batch) => {
      const { data } = await callPmsApi(
        "getReservations",
        pmsApi.get<PmsEnvelope<ApiReservationDocument[]>>("reservations", { params: { reservationIds: batch } }),
      );
      return data;
    }),
  );
  return batches.flat();
}

async function fetchPayments(reservationId: string): Promise<ApiPayment[]> {
  const { data } = await callPmsApi(
    "getPayments",
    pmsApi.get<PmsEnvelope<ApiReservationPayments>>(`reservations/${encodeURIComponent(reservationId)}/payments`),
  );
  return data.payments.map(guestPayment);
}

async function fetchArrival(code: string): Promise<ApiArrival> {
  const { data } = await callApi(
    "getArrival",
    guestApi.get<PmsEnvelope<ApiArrival>>(`frontdesk/arrival/${encodeURIComponent(code)}`),
  );
  return data;
}

async function coveredBooking(code: string): Promise<ApiCoveredBooking> {
  const booking = (await getCoveredBookings()).find((covered) => sameCode(covered.confirmation_code, code));
  if (!booking) notFound();
  return booking;
}

export async function getReservationId(code: string): Promise<string> {
  return (await coveredBooking(code)).id;
}

async function loadReservation(code: string): Promise<ApiReservation> {
  const booking = await coveredBooking(code);
  const [[document], payments, arrival] = await Promise.all([
    fetchDocuments([booking.id]),
    fetchPayments(booking.id),
    fetchArrival(booking.confirmation_code),
  ]);
  if (!document) notFound();

  return {
    ...document,
    listing: document.listing && {
      ...document.listing,
      check_in_time: arrival.stay_times?.check_in_time ?? document.listing.check_in_time,
      check_out_time: arrival.stay_times?.check_out_time ?? document.listing.check_out_time,
    },
    current: arrival.current,
    check_in_required: arrival.check_in_required,
    checklist: arrival.checklist,
    door_access: arrival.door_access,
    stay_times: arrival.stay_times ?? null,
    unit_info: arrival.unit_info ?? null,
    check_in_details: arrival.check_in_details,
    check_in_progress: arrival.check_in_progress,
    pay_later: arrival.pay_later,
    payments,
  };
}

export const getReservations = cache(async (): Promise<ApiReservationRow[]> => {
  const covered = await getCoveredBookings();
  if (covered.length === 0) return [];

  const documents = new Map(
    (await fetchDocuments(covered.map((booking) => booking.id))).map((document) => [document.id, document]),
  );
  return covered.map((booking) => {
    const listing = documents.get(booking.id)?.listing ?? null;
    return {
      ...booking,
      listing: listing && { name: listing.name, city: listing.city, thumbnail_url: listing.thumbnail_url },
    };
  });
});

export const getReservation = cache(loadReservation);

export async function getReservationAfterCheckIn(code: string): Promise<ApiReservation> {
  if ((await coveredBooking(code)).check_in_required) redirect(checkInPath(code));
  return getReservation(code);
}

export const getSelectedBooking = cache(
  async (code: string | null = null): Promise<{ selected: ApiReservationRow | null; bookings: ApiReservationRow[] }> => {
    const [bookings, chosen] = await Promise.all([getReservations(), getSelectedReservation()]);
    if (code) return { selected: bookings.find((booking) => sameCode(booking.confirmation_code, code)) ?? null, bookings };

    const selected =
      bookings.find((booking) => chosen !== null && sameCode(booking.confirmation_code, chosen)) ??
      bookings.find((booking) => booking.current) ??
      bookings[0] ??
      null;
    return { selected, bookings };
  },
);
