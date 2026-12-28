import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { formatMonthDay, nightsBetween, pluralize } from "@/lib/utils";
import { chooseReservation } from "./actions/reservations.actions";
import type { ApiReservationRow } from "./types";

function BookingSummary({ booking }: { booking: ApiReservationRow }) {
  return (
    <>
      <span className="block size-[60px] shrink-0 rounded-[18px] bg-console p-1 shadow-well sm:size-16">
        <span className="relative block size-full overflow-hidden rounded-[14px]">
          {booking.listing?.thumbnail_url ? (
            <Image src={booking.listing.thumbnail_url} alt="" fill sizes="64px" className="object-cover" />
          ) : null}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left">
        <span className="block w-full truncate text-[14.5px] font-semibold text-ink">{booking.listing?.name ?? "Your stay"}</span>
        <span className="block text-[13px] text-console-label tabular-nums">
          {formatMonthDay(booking.check_in)} – {formatMonthDay(booking.check_out)} · {pluralize(nightsBetween(booking.check_in, booking.check_out), "night", "nights")}
        </span>
        <span className="mt-1 inline-flex max-w-full items-center rounded-full px-2.5 py-0.5 font-mono text-[11.5px] tracking-wide text-ink-soft shadow-well">
          <span className="sr-only">Confirmation code </span>
          <span className="truncate">{booking.confirmation_code}</span>
        </span>
      </span>
    </>
  );
}

export function BookingSwitcher({ selected, bookings }: { selected: ApiReservationRow; bookings: ApiReservationRow[] }) {
  const others = bookings.filter((booking) => booking.confirmation_code !== selected.confirmation_code);
  if (others.length === 0) return null;

  return (
    <details className="group w-full min-w-0 rounded-[24px] key-surface shadow-key">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-[24px] px-5 py-3.5 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14.5px] font-semibold text-ink">{selected.listing?.name ?? "Your stay"}</span>
          <span className="block text-[13px] text-console-label">
            Switch to {others.length === 1 ? "your other booking" : `one of ${others.length} other bookings`}
          </span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-ink transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="flex flex-col gap-1 px-2.5 pb-2.5">
        {others.map((booking) => (
          <li key={booking.confirmation_code}>
            <form action={chooseReservation}>
              <input type="hidden" name="confirmation_code" value={booking.confirmation_code} />
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center gap-3 rounded-[18px] p-2 transition-[box-shadow] duration-200 hover:shadow-well focus-visible:outline-2 focus-visible:outline-brand"
              >
                <BookingSummary booking={booking} />
              </button>
            </form>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function NoBookings() {
  return (
    <div className="rounded-[28px] neu-card p-6">
      <p className="font-semibold text-ink">No current bookings</p>
      <p className="mt-1 text-[14px] text-console-label">
        Bookings appear here from a few weeks before arrival until check-out. Booked under another email? Sign out and
        use that email or your confirmation code.
      </p>
    </div>
  );
}
