import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn, formatMonthDay, nightsBetween, pluralize } from "@/lib/utils";
import { chooseReservation } from "./actions/reservations.actions";
import type { ApiReservationRow } from "./types";

function BookingSummary({ booking }: { booking: ApiReservationRow }) {
  return (
    <>
      <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-paper sm:size-14">
        {booking.listing?.thumbnail_url ? (
          <Image src={booking.listing.thumbnail_url} alt="" fill sizes="56px" className="object-cover" />
        ) : null}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[14px] font-semibold text-ink">
          {booking.listing?.name ?? "Your stay"}
        </span>
        <span className="block text-[12.5px] text-stone tabular-nums">
          {formatMonthDay(booking.check_in)} – {formatMonthDay(booking.check_out)} ·{" "}
          {pluralize(nightsBetween(booking.check_in, booking.check_out), "night", "nights")} · Confirmation code{" "}
          {booking.confirmation_code}
        </span>
      </span>
    </>
  );
}

export function SelectedBooking({
  selected,
  bookings,
}: {
  selected: ApiReservationRow;
  bookings: ApiReservationRow[];
}) {
  const others = bookings.filter((booking) => booking.confirmation_code !== selected.confirmation_code);
  const detailsHref = `/reservations/${encodeURIComponent(selected.confirmation_code)}`;

  return (
    <div className="w-full max-w-[520px] min-w-0 rounded-2xl border border-line bg-white">
      <div className="flex items-center gap-3 p-2.5 pr-3">
        <BookingSummary booking={selected} />
        <Link
          href={detailsHref}
          className="inline-flex shrink-0 items-center gap-0.5 text-[12.5px] font-semibold text-brand hover:text-brand-deep"
        >
          Details
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {others.length > 0 ? (
        <details className="group border-t border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-[12.5px] font-semibold text-stone hover:text-ink [&::-webkit-details-marker]:hidden">
            Switch booking ({others.length})
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="flex flex-col gap-1 px-2 pb-2">
            {others.map((booking) => (
              <li key={booking.confirmation_code}>
                <form action={chooseReservation}>
                  <input type="hidden" name="confirmation_code" value={booking.confirmation_code} />
                  <button
                    type="submit"
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl p-2 transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-brand",
                      !booking.current && "opacity-70",
                    )}
                  >
                    <BookingSummary booking={booking} />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

export function NoBookings() {
  return (
    <div className="rounded-3xl border border-line bg-white p-6">
      <p className="font-semibold text-ink">No current bookings</p>
      <p className="mt-1 text-[14px] text-stone">
        Bookings appear here from a few weeks before arrival until check-out. Booked under another email? Sign out and
        use that email or your confirmation code.
      </p>
    </div>
  );
}
