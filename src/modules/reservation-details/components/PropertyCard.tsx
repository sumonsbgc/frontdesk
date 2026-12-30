import Image from "next/image";
import { Clock, MapPin, Phone } from "lucide-react";
import { formatClock } from "@/lib/utils";
import { SupportTile } from "@/modules/catalog/components/SupportTile";
import type { ApiReservation } from "@/modules/reservations/types";
import { humanize } from "../detailFormat";

export function PropertyCard({ reservation }: { reservation: ApiReservation }) {
  const listing = reservation.listing;
  if (!listing) return null;

  const checkInTime = formatClock(listing.check_in_time);
  const checkOutTime = formatClock(listing.check_out_time);
  const kind = [humanize(listing.property_type), humanize(listing.room_type)].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="property-heading" className="overflow-hidden rounded-[28px] neu-card">
      {listing.photo_url ? (
        <div className="relative aspect-[16/10] w-full neu-well">
          <Image src={listing.photo_url} alt={listing.name ?? "The property"} fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover" />
        </div>
      ) : null}
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="property-heading" className="text-[12px] font-semibold tracking-[0.16em] text-console-label uppercase">
            Your place
          </h2>
          <p className="text-[17px] leading-snug font-semibold text-ink">{listing.name ?? "Your stay"}</p>
          {kind ? <p className="text-[13px] text-console-label">{kind}</p> : null}
        </div>

        <ul className="flex flex-col gap-3.5 text-[14px]">
          {listing.address ? (
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-[18px] shrink-0 text-console-label" aria-hidden />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.address)}`}
                target="_blank"
                rel="noreferrer"
                className="text-ink underline-offset-4 hover:underline"
              >
                {listing.address}
              </a>
            </li>
          ) : null}
          {checkInTime || checkOutTime ? (
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-[18px] shrink-0 text-console-label" aria-hidden />
              <span className="text-ink">
                {[checkInTime && `Check in from ${checkInTime}`, checkOutTime && `check out by ${checkOutTime}`].filter(Boolean).join(", ")}
              </span>
            </li>
          ) : null}
          {listing.contact_phone ? (
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-[18px] shrink-0 text-console-label" aria-hidden />
              <SupportTile
                channel="call"
                phone={listing.contact_phone.replace(/[^\d+]/g, "")}
                code={reservation.confirmation_code}
                className="font-semibold text-ink underline-offset-4 hover:underline"
              >
                Call the front desk
              </SupportTile>
            </li>
          ) : null}
        </ul>

        <p className="text-[12px] text-mist">Listing {listing.id}</p>
      </div>
    </section>
  );
}
