import Link from "next/link";
import { CalendarClock, CalendarPlus, LayoutGrid } from "lucide-react";
import { Button, buttonVariants } from "@/components/frontdesk/Button";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { payHref } from "@/modules/payment/utils/payHref";
import { cn, formatClock, formatMoney, pluralize } from "@/lib/utils";
import { ExtendStayTile, type ExtensionInCart } from "@/modules/stay/components/ExtendStayTile";
import type { ExtensionWindow } from "@/modules/stay/types";
import { payLaterDue } from "@/modules/payment/utils/payLaterDue";
import type { ApiReservation } from "@/modules/reservations/types";
import { TONE_CLASSES, humanize, longDay, reservationTone } from "../detailFormat";

type StayExtension = { code: string; window: ExtensionWindow; inCart: ExtensionInCart | null };

type StaySummaryProps = { reservation: ApiReservation; extend: StayExtension | null };

export function StaySummary({ reservation, extend }: StaySummaryProps) {
  const listing = reservation.listing;
  const currency = reservation.currency.toUpperCase();
  const checkInTime = formatClock(listing?.check_in_time);
  const checkOutTime = formatClock(listing?.check_out_time);
  const due = reservation.money.balance_due > 0;
  const plan = reservation.pay_later?.plan ?? null;
  const owed = payLaterDue(reservation);

  return (
    <section aria-label="Stay at a glance" className="flex flex-col gap-5 rounded-[28px] neu-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-3 py-1 text-[12.5px] font-semibold", TONE_CLASSES[reservationTone(reservation.status)])}>
          {humanize(reservation.status)}
        </span>
        <span className="rounded-full neu-well px-3 py-1 text-[12.5px] font-semibold text-console-label">
          {pluralize(reservation.nights, "night", "nights")}
        </span>
        <span className="rounded-full neu-well px-3 py-1 text-[12.5px] font-semibold text-console-label">
          {pluralize(reservation.guests, "guest", "guests")}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-0.5">
          <dt className="text-[12.5px] text-console-label">Check in</dt>
          <dd className="text-[16px] font-semibold text-ink">{longDay(reservation.check_in)}</dd>
          {checkInTime ? <dd className="text-[13px] text-console-label">from {checkInTime}</dd> : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-[12.5px] text-console-label">Check out</dt>
          <dd className="text-[16px] font-semibold text-ink">{longDay(reservation.check_out)}</dd>
          {checkOutTime ? <dd className="text-[13px] text-console-label">by {checkOutTime}</dd> : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-[12.5px] text-console-label">Total</dt>
          <dd className="text-[16px] font-semibold text-ink tabular-nums">{formatMoney(reservation.money.total_price, currency)}</dd>
          {reservation.money.total_tax > 0 ? (
            <dd className="text-[13px] text-console-label tabular-nums">includes {formatMoney(reservation.money.total_tax, currency)} tax</dd>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-[12.5px] text-console-label">{due ? "Balance due" : "Balance"}</dt>
          <dd className={cn("text-[16px] font-semibold tabular-nums", due ? "text-brand" : "text-done")}>
            {due ? formatMoney(reservation.money.balance_due, currency) : "Paid in full"}
          </dd>
        </div>
      </dl>

      {plan && owed > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl neu-well p-4 sm:flex-row sm:items-center">
          <CalendarClock className="size-5 shrink-0 text-brand" aria-hidden />
          <p className="flex-1 text-[14px] text-brand-deep">
            <strong>{formatMoney(owed, currency)}</strong> for your pay later night {plan.overdue ? "is overdue" : `is due by check-out, ${longDay(plan.due_on)}`}.
          </p>
          <Button asChild size="sm">
            <Link href={payHref(reservation.confirmation_code)}>Pay now</Link>
          </Button>
        </div>
      ) : null}

      {reservation.current ? (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          {owed > 0 || !extend ? null : (
            <div className="sm:flex-1">
              <ExtendStayTile {...extend} autoOpen={false} className={cn(buttonVariants({ size: "md" }), "w-full")}>
                <CalendarPlus aria-hidden />
                Extend stay
              </ExtendStayTile>
            </div>
          )}
          <Button asChild variant="secondary" size="md" className="sm:flex-1">
            <Link href={GUEST_HOME_PATH}>
              <LayoutGrid aria-hidden />
              Browse add-ons
            </Link>
          </Button>
        </div>
      ) : null}
    </section>
  );
}
