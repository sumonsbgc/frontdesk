"use server";

import { getReservation } from "@/modules/reservations/services/reservations.service";
import { fetchBookedNights } from "../services/extension.service";

const CODE = /^[A-Za-z0-9-]{1,32}$/;

export async function refreshBookedNightsAction(code: unknown): Promise<string[] | null> {
  if (typeof code !== "string" || !CODE.test(code)) return null;
  try {
    const reservation = await getReservation(code);
    return reservation.listing ? await fetchBookedNights(reservation.listing.id) : null;
  } catch {
    return null;
  }
}
