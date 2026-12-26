import { Suspense } from "react";
import { Panel } from "@/components/frontdesk/Panel";
import { CartButton, CartButtonSkeleton } from "@/modules/cart/components/CartButton";
import { Catalog, CatalogSkeleton } from "@/modules/catalog/Catalog";
import { NoBookings, SelectedBooking } from "@/modules/reservations/Reservations";
import { getReservationAfterCheckIn, getSelectedBooking } from "@/modules/reservations/services/reservations.service";

function Welcome() {
  return (
    <div>
      <p className="text-[15px] text-stone sm:text-lg">Welcome to</p>
      <h1 className="text-[22px] font-bold tracking-[-0.01em] text-ink sm:text-[30px]">Metro Front Desk</h1>
    </div>
  );
}

export async function Home({ addon }: { addon: Promise<string | null> }) {
  const { selected, bookings } = await getSelectedBooking();

  if (!selected) {
    return (
      <Panel className="flex flex-col gap-6 sm:gap-8">
        <Welcome />
        <NoBookings />
      </Panel>
    );
  }

  const [reservation, selectedSlug] = await Promise.all([getReservationAfterCheckIn(selected.confirmation_code), addon]);

  return (
    <Panel className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <Welcome />
        <div className="flex items-start gap-3">
          <SelectedBooking selected={selected} bookings={bookings} />
          <Suspense fallback={<CartButtonSkeleton />}>
            <CartButton code={reservation.confirmation_code} />
          </Suspense>
        </div>
      </header>

      <Suspense key={reservation.confirmation_code} fallback={<CatalogSkeleton />}>
        <Catalog
          code={reservation.confirmation_code}
          nights={reservation.nights}
          contactPhone={reservation.listing?.contact_phone ?? null}
          selectedSlug={selectedSlug}
        />
      </Suspense>
    </Panel>
  );
}

export function HomeSkeleton() {
  return (
    <Panel className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:justify-between" aria-hidden>
        <div className="h-16 w-56 animate-pulse rounded-xl bg-paper" />
        <div className="h-[76px] w-full max-w-[520px] animate-pulse rounded-2xl bg-paper" />
      </div>
      <CatalogSkeleton />
    </Panel>
  );
}
