import "server-only";

import { callPmsApi } from "@/lib/http/callPmsApi";
import { pmsApi } from "@/lib/http/pmsApi";
import type { PmsEnvelope } from "@/lib/http/types";
import type { ApiReservation } from "@/modules/reservations/types";
import type { ExtensionWindow } from "../types";

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function todayIn(timeZone: string | undefined): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

export async function fetchBookedNights(listingId: string): Promise<string[]> {
  const { data } = await callPmsApi(
    "getUnavailableDates",
    pmsApi.get<PmsEnvelope<string[]>>(`listings/${encodeURIComponent(listingId)}/unavailable-dates`),
  );
  return (data ?? []).filter((day) => ISO_DAY.test(day));
}

export async function getExtensionWindow(reservation: ApiReservation): Promise<ExtensionWindow> {
  const listing = reservation.listing;
  const timeZone = listing?.timezone ?? undefined;
  const from = reservation.check_out;
  const base = {
    listingId: listing?.id ?? "",
    from,
    timeZone: timeZone ?? null,
    currency: reservation.currency.toUpperCase(),
  };

  if (!listing || from < todayIn(timeZone)) {
    return { ...base, bookedNights: [], reason: "over" };
  }

  if (reservation.pay_later?.offer.reason === "managed_by_source") {
    return { ...base, bookedNights: [], reason: "channel" };
  }

  const bookedNights = await fetchBookedNights(listing.id);
  return { ...base, bookedNights, reason: bookedNights.includes(from) ? "booked" : null };
}
