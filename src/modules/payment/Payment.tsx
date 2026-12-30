import { Panel } from "@/components/frontdesk/Panel";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Pencil } from "lucide-react";
import { GUEST_HOME_PATH, OVERVIEW_PATH, PROCESSING_PATH } from "@/lib/auth/constants";
import { BackLink } from "@/modules/cart/components/BackLink";
import { EmptyCart } from "@/modules/cart/components/EmptyCart";
import { getCart, getExpiredCart } from "@/modules/cart/services/cart.service";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { canChangeCheckInItems, checkInExtras } from "@/modules/check-in/extras";
import { getCheckIn } from "@/modules/check-in/services/check-in.service";
import { NoBookings } from "@/modules/reservations/Reservations";
import { getReservationAfterCheckIn, getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { CardPayment } from "./components/CardPayment";
import { CartPayment } from "./components/CartPayment";
import { ExtraNightDue } from "./components/ExtraNightDue";
import { getPaymentProgress } from "./services/payment.service";
import { payLaterDue } from "./utils/payLaterDue";
import { paymentHref } from "./utils/paymentHref";
import { isRunning } from "./utils/paymentState";

type PaymentProps = { code: string | null; fromCheckIn: boolean; orderUpdated: boolean };

export async function Payment({ code: requested, fromCheckIn, orderUpdated }: PaymentProps) {
  const { selected } = await getSelectedBooking(requested);

  if (!selected) {
    return (
      <Panel className="flex flex-col gap-6">
        <BackLink href={GUEST_HOME_PATH} label="Back to front desk" />
        <NoBookings />
      </Panel>
    );
  }

  const code = selected.confirmation_code;
  const [reservation, cart, expired, addOns, progress] = await Promise.all([
    getReservationAfterCheckIn(code),
    getCart(code),
    getExpiredCart(code),
    getAddOns(),
    getPaymentProgress(code),
  ]);
  if (progress.payment_id && isRunning(progress.state)) {
    redirect(paymentHref(PROCESSING_PATH, { code, paymentId: progress.payment_id, quoteId: progress.charge_quote_id ?? null }));
  }

  const timeZone = reservation.listing?.timezone ?? null;
  const owed = payLaterDue(reservation);
  const plan = reservation.pay_later?.plan ?? null;
  const currency = reservation.currency.toUpperCase();
  const checkInOpen = reservation.check_in_progress.status === "submitted" && reservation.check_in_progress.open;
  const checkIn = checkInOpen && (cart || owed <= 0) ? await getCheckIn(code).catch(() => null) : null;
  const canChangeItems = checkIn !== null && canChangeCheckInItems(checkIn, checkInExtras(addOns, reservation, cart?.accommodation?.nights_added ?? 0));

  return (
    <Panel className="flex flex-col gap-6 sm:gap-8">
      <header>
        <BackLink
          href={cart ? OVERVIEW_PATH : GUEST_HOME_PATH}
          label={cart ? "Back to your order" : "Back to front desk"}
        />
        <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Payment</h1>
        <p className="mt-1 text-[14px] text-console-label">
          {selected.listing?.name ?? "Your stay"} · {code}
        </p>
      </header>

      {orderUpdated && cart ? (
        <p role="status" className="rounded-2xl bg-warn/10 px-4 py-3 text-[14px] text-ink">
          Your booking or its prices changed, so we updated your order. You haven&apos;t been charged. Check the new total, then pay again.
        </p>
      ) : null}

      {fromCheckIn && cart ? (
        <p className="rounded-2xl bg-done/10 px-4 py-3 text-[14px] text-ink">
          Your check-in form is in. Pay for the extras you chose to add them to your stay.
        </p>
      ) : null}

      {canChangeItems ? (
        <Link href={`/reservations/${encodeURIComponent(code)}/check-in`} className="-mt-2 inline-flex min-h-11 w-fit items-center gap-2 text-[14px] font-semibold text-brand hover:underline">
          <Pencil className="size-4" aria-hidden />
          {cart ? "Change your check-in items" : "Choose your check-in items"}
        </Link>
      ) : null}

      {cart ? (
        <CartPayment code={code} cart={cart} addOns={addOns} nights={reservation.nights + (cart.accommodation?.nights_added ?? 0)} timeZone={timeZone} />
      ) : owed > 0 && plan ? (
        <ExtraNightDue amount={owed} currency={currency} plan={plan} timeZone={timeZone}>
          <CardPayment key={`balance-${plan.id}`} code={code} amount={owed} currency={currency} mode="balance" />
        </ExtraNightDue>
      ) : (
        <EmptyCart code={code} expired={expired} />
      )}
    </Panel>
  );
}

export function PaymentSkeleton() {
  return (
    <Panel className="flex flex-col gap-6">
      <div className="h-16 w-48 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="h-[260px] animate-pulse rounded-3xl neu-well" aria-hidden />
    </Panel>
  );
}
