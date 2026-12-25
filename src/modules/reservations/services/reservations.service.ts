import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { callAsGuest, pmsAsGuest } from "@/lib/api/pms";
import type { PmsEnvelope } from "@/lib/api/type";
import { getSelectedReservation } from "@/lib/auth/guest-session";
import type { ApiReservation, ApiReservationRow } from "../types";

export const getReservations = cache(async (): Promise<ApiReservationRow[]> => {
  const { data } = await callAsGuest("getReservations", () =>
    pmsAsGuest.get<PmsEnvelope<{ results: ApiReservationRow[] }>>("frontdesk/reservations"),
  );
  return data.results;
});

export const getReservation = cache(async (code: string): Promise<ApiReservation> => {
  try {
    const { data } = await callAsGuest("getReservation", () =>
      pmsAsGuest.get<PmsEnvelope<ApiReservation>>(`frontdesk/reservations/${encodeURIComponent(code)}`),
    );
    return data;
  } catch (error) {
    if (error instanceof AppError && error.code === ErrorCode.NOT_FOUND) notFound();
    throw error;
  }
});

export async function fetchReservationFresh(code: string): Promise<ApiReservation> {
  const { data } = await callAsGuest("getReservation", () =>
    pmsAsGuest.get<PmsEnvelope<ApiReservation>>(`frontdesk/reservations/${encodeURIComponent(code)}`),
  );
  return data;
}

export const getSelectedBooking = cache(
  async (): Promise<{ selected: ApiReservationRow | null; bookings: ApiReservationRow[] }> => {
    const [bookings, chosen] = await Promise.all([getReservations(), getSelectedReservation()]);
    const matches = (booking: ApiReservationRow) => booking.confirmation_code.toUpperCase() === chosen?.toUpperCase();
    const selected = bookings.find(matches) ?? bookings.find((booking) => booking.current) ?? bookings[0] ?? null;
    return { selected, bookings };
  },
);
