import { Suspense, type ReactNode } from "react";
import { CartButton, CartButtonSkeleton } from "@/modules/cart/components/CartButton";
import { Catalog, CatalogSkeleton } from "@/modules/catalog/Catalog";
import { getReservationAfterCheckIn, getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { BookingSwitcher } from "@/modules/reservations/Reservations";
import { NextStep } from "./components/NextStep";
import { getGuestSession } from "@/lib/auth/guest-session";
import { formatMonthDay, nightsBetween } from "@/lib/utils";

const HERO =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-7 lg:grid-cols-[minmax(0,1fr)_360px_auto] lg:gap-x-10";

type StayDates = { checkIn: string; checkOut: string; timeZone: string | null };

function HomeFrame({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-9 px-4 pt-7 pb-14 sm:gap-12 sm:px-2 sm:pt-4">{children}</div>;
}

function partOfDay(timeZone: string | null): string {
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: timeZone ?? undefined }).format(new Date()));
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

function todayIn(timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timeZone ?? undefined, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function stayProgress({ checkIn, checkOut, timeZone }: StayDates): { label: string; percent: number } {
  const today = todayIn(timeZone);

  if (today < checkIn) {
    const days = nightsBetween(today, checkIn);
    return { label: days === 1 ? "Check-in tomorrow" : `Check-in in ${days} days`, percent: 0 };
  }
  if (today >= checkOut) return { label: today === checkOut ? "Check-out today" : "Stay complete", percent: 100 };

  const nights = nightsBetween(checkIn, checkOut);
  const night = nightsBetween(checkIn, today) + 1;
  return { label: `Night ${night} of ${nights}`, percent: (night / nights) * 100 };
}

function StayGroove(stay: StayDates) {
  const { label, percent } = stayProgress(stay);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3 text-[13.5px] text-console-label tabular-nums">
        <span>{formatMonthDay(stay.checkIn)}</span>
        <span className="font-semibold text-ink">{label}</span>
        <span>{formatMonthDay(stay.checkOut)}</span>
      </div>
      <div className="h-3.5 rounded-full p-[4px] shadow-well" aria-hidden>
        {percent > 0 ? (
          <div
            className="h-full origin-left animate-charge rounded-full bg-[linear-gradient(90deg,#ff7d97,var(--color-brand))] shadow-[0_0_10px_rgb(238_39_81/0.4)]"
            style={{ width: `${percent}%` }}
          />
        ) : null}
      </div>
    </div>
  );
}

function Welcome({ greeting, name }: { greeting: string; name: string | null }) {
  return (
    <h1 className="min-w-0 leading-[1.08] tracking-[-0.03em] text-ink">
      <span className="block text-[clamp(1.5rem,7.4vw,1.875rem)] font-normal text-console-label sm:text-[40px]">{name ? `${greeting},` : greeting}</span>
      {name ? <span className="block truncate pb-1 font-display text-[clamp(2.25rem,11.5vw,2.875rem)] font-bold sm:text-[64px]">{name}</span> : null}
    </h1>
  );
}

function EmptyStay() {
  return (
    <div className="rounded-[28px] bg-console p-6 shadow-console sm:p-8">
      <p className="font-display text-lg font-bold text-ink">No current bookings</p>
      <p className="mt-2 max-w-prose text-[14.5px] leading-relaxed text-console-label">
        Bookings appear here from a few weeks before arrival until check-out. Booked under another email? Sign out and use that email or your
        confirmation code.
      </p>
    </div>
  );
}

export async function Home({ addon }: { addon: Promise<string | null> }) {
  const [{ selected, bookings }, session] = await Promise.all([getSelectedBooking(), getGuestSession()]);
  const name = session?.guest?.firstName ?? null;

  if (!selected) {
    return (
      <HomeFrame>
        <Welcome greeting="Welcome" name={name} />
        <EmptyStay />
      </HomeFrame>
    );
  }

  const [reservation, selectedSlug] = await Promise.all([getReservationAfterCheckIn(selected.confirmation_code), addon]);
  const timeZone = reservation.listing?.timezone ?? null;

  return (
    <HomeFrame>
      <header className={HERO}>
        <Welcome greeting={partOfDay(timeZone)} name={name} />
        <div className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <StayGroove checkIn={reservation.check_in} checkOut={reservation.check_out} timeZone={timeZone} />
        </div>
        <div className="col-start-2 row-start-1 lg:col-start-3">
          <Suspense fallback={<CartButtonSkeleton />}>
            <CartButton code={reservation.confirmation_code} />
          </Suspense>
        </div>
      </header>

      <BookingSwitcher selected={selected} bookings={bookings} />
      <NextStep reservation={reservation} today={todayIn(timeZone)} />

      <section aria-label="Services for your stay">
        <Suspense key={reservation.confirmation_code} fallback={<CatalogSkeleton />}>
          <Catalog
            code={reservation.confirmation_code}
            nights={reservation.nights}
            contactPhone={reservation.listing?.contact_phone ?? null}
            selectedSlug={selectedSlug}
          />
        </Suspense>
      </section>
    </HomeFrame>
  );
}

export function HomeSkeleton() {
  return (
    <HomeFrame>
      <div className={HERO} aria-hidden>
        <div className="flex flex-col gap-3">
          <div className="h-7 w-44 animate-pulse rounded-full shadow-well sm:h-10 sm:w-64" />
          <div className="h-10 w-32 animate-pulse rounded-full shadow-well sm:h-14 sm:w-48" />
        </div>
        <div className="col-span-2 row-start-2 h-3.5 animate-pulse rounded-full shadow-well lg:col-span-1 lg:col-start-2 lg:row-start-1" />
        <div className="col-start-2 row-start-1 lg:col-start-3">
          <CartButtonSkeleton />
        </div>
      </div>
      <CatalogSkeleton />
    </HomeFrame>
  );
}
