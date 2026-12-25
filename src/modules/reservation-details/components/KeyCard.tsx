import Image from "next/image";
import { formatClock, formatStayDay, pluralize } from "@/lib/utils";
import type { ApiReservation } from "@/modules/reservations/types";

export function KeyCard({ reservation }: { reservation: ApiReservation }) {
  const listing = reservation.listing;
  const checkInTime = formatClock(listing?.check_in_time);
  const checkOutTime = formatClock(listing?.check_out_time);

  return (
    <section
      aria-label="Your stay"
      className="relative isolate aspect-[1.586/1] w-full max-w-[460px] overflow-hidden rounded-[22px] bg-ink text-white shadow-keycard"
    >
      {listing?.photo_url ? (
        <Image
          src={listing.photo_url}
          alt=""
          fill
          priority
          sizes="(min-width: 640px) 460px, 100vw"
          className="-z-20 object-cover opacity-35"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-linear-to-tr from-ink via-ink/85 to-ink/30" />
      <div className="absolute inset-y-0 left-0 w-[7px] bg-brand" />

      <div className="flex h-full flex-col justify-between gap-4 py-4 pr-5 pl-6 sm:py-5 sm:pr-6 sm:pl-7">
        <div className="flex items-start justify-between gap-4">
          <p className="line-clamp-2 max-w-[78%] text-[12.5px] leading-snug font-semibold text-white/80">
            {listing?.name ?? "Your stay"}
          </p>
          <span className="shrink-0 font-mono text-[11px] tracking-[0.12em] whitespace-nowrap text-white/60">{reservation.confirmation_code}</span>
        </div>

        <div>
          <div className="flex items-end gap-3 font-display tabular-nums">
            <div>
              <p className="text-[10.5px] font-sans font-semibold tracking-[0.16em] text-white/55 uppercase">Check in</p>
              <p className="text-[22px] leading-none tracking-[-0.02em] sm:text-[26px]">{formatStayDay(reservation.check_in)}</p>
            </div>
            <span aria-hidden className="mb-1 h-px flex-1 bg-white/25" />
            <div className="text-right">
              <p className="text-[10.5px] font-sans font-semibold tracking-[0.16em] text-white/55 uppercase">Check out</p>
              <p className="text-[22px] leading-none tracking-[-0.02em] sm:text-[26px]">{formatStayDay(reservation.check_out)}</p>
            </div>
          </div>
          <p className="mt-2 text-[12.5px] text-white/70">
            {[checkInTime && `In from ${checkInTime}`, checkOutTime && `out by ${checkOutTime}`].filter(Boolean).join(", ")}
            {" · "}
            {pluralize(reservation.nights, "night", "nights")}
          </p>
        </div>

      </div>
    </section>
  );
}
