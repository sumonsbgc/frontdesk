import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { ExtraNightDue } from "@/modules/payment/components/ExtraNightDue";
import { payLaterDue } from "@/modules/payment/utils/payLaterDue";
import { heldUntil } from "@/modules/payment/utils/stayTimes";
import { NoBookings } from "@/modules/reservations/Reservations";
import { getReservationAfterCheckIn, getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { BackLink } from "./components/BackLink";
import { EmptyCart } from "./components/EmptyCart";
import { OrderSummary } from "./components/OrderSummary";
import { getCart, getExpiredCart } from "./services/cart.service";

export async function Order() {
  const { selected } = await getSelectedBooking();

  if (!selected) {
    return (
      <Panel className="flex flex-col gap-6">
        <BackLink href={GUEST_HOME_PATH} label="Back to front desk" />
        <NoBookings />
      </Panel>
    );
  }

  const code = selected.confirmation_code;
  const [reservation, cart, expired, addOns] = await Promise.all([getReservationAfterCheckIn(code), getCart(code), getExpiredCart(code), getAddOns()]);
  const timeZone = reservation.listing?.timezone ?? null;
  const owed = payLaterDue(reservation);
  const plan = reservation.pay_later?.plan ?? null;
  const currency = reservation.currency.toUpperCase();

  return (
    <Panel className="flex flex-col gap-6 sm:gap-8">
      <header>
        <BackLink href={GUEST_HOME_PATH} label="Back to front desk" />
        <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Order overview</h1>
        <p className="mt-1 text-[14px] text-console-label">
          {selected.listing?.name ?? "Your stay"} · {code}
        </p>
      </header>

      {cart ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <OrderSummary code={code} cart={cart} addOns={addOns} nights={reservation.nights + (cart.accommodation?.nights_added ?? 0)} />

          <aside className="flex flex-col gap-4 rounded-[28px] neu-well p-5">
            <Button asChild size="lg">
              <Link href={PAYMENT_PATH}>
                Continue to payment
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href={GUEST_HOME_PATH}>
                <Plus aria-hidden />
                Add more
              </Link>
            </Button>
            <p className="text-[12.5px] text-console-label">
              Prices are held until {heldUntil(cart.expires_at, timeZone)}. Nothing is added to your stay until you pay.
            </p>
          </aside>
        </div>
      ) : owed > 0 && plan ? (
        <ExtraNightDue amount={owed} currency={currency} plan={plan} timeZone={timeZone}>
          <Button asChild size="lg">
            <Link href={PAYMENT_PATH}>
              Pay {formatMoney(owed, currency)}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </ExtraNightDue>
      ) : (
        <EmptyCart code={code} expired={expired} />
      )}
    </Panel>
  );
}

export function OrderSkeleton() {
  return (
    <Panel className="flex flex-col gap-6">
      <div className="h-16 w-48 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="h-[260px] animate-pulse rounded-3xl neu-well" aria-hidden />
    </Panel>
  );
}
