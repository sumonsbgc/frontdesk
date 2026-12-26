import "server-only";

import { apiV1 } from "@/lib/api/Api";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { envelope } from "@/lib/api/envelope";
import { clientTokenHeaders } from "@/lib/auth/client-token";
import type { PmsEnvelope } from "@/lib/api/type";
import type { ApiReservation } from "@/modules/reservations/types";
import type { ExtensionWindow } from "../types";

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function todayIn(timeZone: string | undefined): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

export async function fetchBookedNights(listingId: string): Promise<string[]> {
  const { data } = await envelope(
    callPmsApi("getUnavailableDates", async () =>
      apiV1.get<PmsEnvelope<string[]>>(`listings/${encodeURIComponent(listingId)}/unavailable-dates`, {
        headers: await clientTokenHeaders(),
      }),
    ),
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

  const bookedNights = await fetchBookedNights(listing.id);
  return { ...base, bookedNights, reason: bookedNights.includes(from) ? "booked" : null };
}
