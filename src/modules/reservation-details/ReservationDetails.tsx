import Link from "next/link";
import { ChevronLeft, DoorOpen, Wrench } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { getCart } from "@/modules/cart/services/cart.service";
import { getReservationAfterCheckIn } from "@/modules/reservations/services/reservations.service";
import { extensionInCart } from "@/modules/stay/extensionInCart";
import { getExtensionWindow } from "@/modules/stay/services/extension.service";
import { ArrivalTrack } from "./components/ArrivalTrack";
import { BookingSection, GuestSection, PartySection, UnitSection } from "./components/BookingSections";
import { CheckInCallout } from "./components/CheckInCallout";
import { UnitAccess } from "@/modules/doors/components/UnitAccess";
import { doorsPath } from "@/modules/doors/holds";
import { KeyCard } from "./components/KeyCard";
import { ChargesSection, PaymentsSection } from "./components/MoneySections";
import { PropertyCard } from "./components/PropertyCard";
import { StaySummary } from "./components/StaySummary";

export async function ReservationDetails({ code }: { code: string }) {
  const reservation = await getReservationAfterCheckIn(code);
  const [extensionWindow, cart] = reservation.current
    ? await Promise.all([getExtensionWindow(reservation), getCart(code)])
    : [null, null];
  const extend = extensionWindow ? { code, window: extensionWindow, inCart: extensionInCart(cart) } : null;

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <header>
        <Link
          href="/reservations"
          className="mb-4 inline-flex w-fit items-center gap-1 rounded-full key-surface py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-soft shadow-key-sm transition-[box-shadow,color] hover:text-brand active:shadow-well"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Back to front desk
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Reservation details</h1>
          {reservation.current ? (
            <Button asChild variant="secondary" size="md">
              <Link href={`/reservations/${encodeURIComponent(reservation.confirmation_code)}/maintenance`}>
                <Wrench aria-hidden />
                Report a problem
              </Link>
            </Button>
          ) : null}
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-6">
        <KeyCard reservation={reservation} />
        <StaySummary reservation={reservation} extend={extend} />
      </div>

      <CheckInCallout reservation={reservation} />

      {reservation.door_access?.offered && reservation.door_access.state === "released" ? (
        <section aria-labelledby="unit-access-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="unit-access-heading" className="text-[17px] font-bold text-ink">
              Getting in
            </h2>
            <Button asChild size="md">
              <Link href={doorsPath(reservation.confirmation_code)}>
                <DoorOpen aria-hidden />
                Unlock doors
              </Link>
            </Button>
          </div>
          <UnitAccess access={reservation.door_access} />
        </section>
      ) : null}

      <ArrivalTrack details={reservation.check_in_details} protection={reservation.checklist.find((item) => item.key === "protection")} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-5">
          <UnitSection reservation={reservation} />
          <GuestSection reservation={reservation} />
          <BookingSection reservation={reservation} />
          <PartySection reservation={reservation} />
          <ChargesSection reservation={reservation} />
          <PaymentsSection reservation={reservation} />
        </div>
        <aside className="order-first lg:sticky lg:top-6 lg:order-none">
          <PropertyCard reservation={reservation} />
        </aside>
      </div>
    </Panel>
  );
}

export function ReservationDetailsSkeleton() {
  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <div className="h-14 w-64 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]" aria-hidden>
        <div className="aspect-[1.586/1] w-full max-w-[460px] animate-pulse rounded-[22px] bg-ink/80" />
        <div className="h-[260px] animate-pulse rounded-3xl neu-well" />
      </div>
      <div className="h-[120px] animate-pulse rounded-3xl neu-well" aria-hidden />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]" aria-hidden>
        <div className="h-[420px] animate-pulse rounded-3xl neu-well" />
        <div className="h-[380px] animate-pulse rounded-3xl neu-well" />
      </div>
    </Panel>
  );
}
