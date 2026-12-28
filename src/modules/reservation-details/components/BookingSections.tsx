import { CarFront, PawPrint, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { pluralize } from "@/lib/utils";
import type { ApiReservation } from "@/modules/reservations/types";
import { dateTime, humanize } from "../detailFormat";
import { InfoSection } from "./InfoSection";

function partyLine(reservation: ApiReservation): string {
  const { numberOfAdults, numberOfChildren, numberOfInfants, numberOfPets } = reservation.number_of_guests;
  return [
    pluralize(numberOfAdults, "adult", "adults"),
    numberOfChildren ? pluralize(numberOfChildren, "child", "children") : null,
    numberOfInfants ? pluralize(numberOfInfants, "infant", "infants") : null,
    numberOfPets ? pluralize(numberOfPets, "pet", "pets") : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export function GuestSection({ reservation }: { reservation: ApiReservation }) {
  const guest = reservation.guest;

  return (
    <InfoSection
      id="guest-heading"
      title="Guest"
      rows={[
        { label: "Name", value: guest?.full_name },
        { label: "Phone", value: guest?.phone ? <a href={`tel:${guest.phone}`} className="underline-offset-4 hover:underline">{guest.phone}</a> : null },
        { label: "Email", value: guest?.email, wide: true },
      ]}
    />
  );
}

export function UnitSection({ reservation }: { reservation: ApiReservation }) {
  const info = reservation.unit_info;
  if (!info) return null;

  return (
    <InfoSection
      id="unit-heading"
      title="Your unit"
      rows={[
        { label: "Wi-Fi name", value: info.wifi_name },
        { label: "Wi-Fi password", value: info.wifi_password ? <span className="font-mono text-[15px] tracking-[0.04em] select-all">{info.wifi_password}</span> : null },
        { label: "Parking", value: info.parking ? <span className="whitespace-pre-line">{info.parking}</span> : null, wide: true },
        { label: "Good to know", value: info.notes ? <span className="whitespace-pre-line">{info.notes}</span> : null, wide: true },
      ]}
    />
  );
}

export function BookingSection({ reservation }: { reservation: ApiReservation }) {
  const timeZone = reservation.listing?.timezone;
  const checkIn = reservation.check_in_details;

  return (
    <InfoSection
      id="booking-heading"
      title="Booking"
      rows={[
        { label: "Confirmation code", value: <span className="font-mono text-[14px] tracking-[0.06em]">{reservation.confirmation_code}</span> },
        { label: "Reservation ID", value: <span className="font-mono text-[13px] break-all text-ink-soft">{reservation.id}</span> },
        { label: "Booked on", value: dateTime(reservation.created_at, timeZone) },
        { label: "Confirmed on", value: dateTime(reservation.confirmed_at, timeZone) },
        { label: "Cancelled on", value: dateTime(reservation.cancelled_at, timeZone) },
        { label: "Guests", value: partyLine(reservation) },
        { label: "Early check-in requested", value: checkIn.early_check_in ? "Yes" : null },
        { label: "Late check-out requested", value: checkIn.late_check_out ? "Yes" : null },
        { label: "Check-in form sent", value: dateTime(checkIn.submitted_at, timeZone) },
        { label: "Photo ID type", value: humanize(checkIn.id_document.type) },
      ]}
    />
  );
}

function PartyGroup({ icon, title, empty, items }: { icon: ReactNode; title: string; empty: string; items: ReactNode[] }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl neu-well p-4">
      <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
        {icon}
        {title}
        <span className="ml-auto text-[12.5px] font-medium text-console-label tabular-nums">{items.length}</span>
      </p>
      {items.length > 0 ? (
        <ul className="flex flex-col gap-1.5 text-[14px] text-ink">
          {items.map((item, index) => (
            <li key={index} className="flex items-baseline justify-between gap-3">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-console-label">{empty}</p>
      )}
    </div>
  );
}

export function PartySection({ reservation }: { reservation: ApiReservation }) {
  const { additional_guests, pets, vehicles } = reservation.check_in_details;

  return (
    <InfoSection id="party-heading" title="Who's coming">
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <PartyGroup
          icon={<UserRound className="size-4 text-console-label" aria-hidden />}
          title="Other guests"
          empty="No other guests named"
          items={additional_guests.map((name) => <span key={name}>{name}</span>)}
        />
        <PartyGroup
          icon={<PawPrint className="size-4 text-console-label" aria-hidden />}
          title="Pets"
          empty="No pets"
          items={pets.map((pet, index) => <span key={`${pet}-${index}`}>{pet}</span>)}
        />
        <PartyGroup
          icon={<CarFront className="size-4 text-console-label" aria-hidden />}
          title="Vehicles"
          empty="No vehicles"
          items={vehicles.map((vehicle, index) => (
            <span key={`${vehicle.name}-${index}`} className="flex w-full items-baseline justify-between gap-3">
              <span>{vehicle.name}</span>
              {vehicle.plate ? <span className="font-mono text-[12.5px] tracking-[0.08em] text-console-label">{vehicle.plate}</span> : null}
            </span>
          ))}
        />
      </div>
    </InfoSection>
  );
}
