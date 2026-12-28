import { CreditCard, Receipt } from "lucide-react";
import { cn, formatMoney } from "@/lib/utils";
import type { ApiReservation } from "@/modules/reservations/types";
import { TONE_CLASSES, dateTime, humanize, paymentKind, paymentState } from "../detailFormat";
import { InfoSection } from "./InfoSection";

export function ChargesSection({ reservation }: { reservation: ApiReservation }) {
  const currency = reservation.currency.toUpperCase();
  const charges = reservation.invoice_items.filter((item) => !item.is_tax);
  const taxes = reservation.invoice_items.filter((item) => item.is_tax);
  const { money } = reservation;
  const due = money.balance_due > 0;

  return (
    <InfoSection id="charges-heading" title="Charges">
      <dl className="mt-4 flex flex-col gap-2.5 text-[14.5px] tabular-nums">
        {charges.map((item) => (
          <div key={item.id} className="flex justify-between gap-4">
            <dt className="text-console-label">{item.title}</dt>
            <dd className="text-ink">{formatMoney(item.amount, currency)}</dd>
          </div>
        ))}
        {taxes.length > 1 ? (
          taxes.map((item) => (
            <div key={item.id} className="flex justify-between gap-4">
              <dt className="text-console-label">{item.title}</dt>
              <dd className="text-ink">{formatMoney(item.amount, currency)}</dd>
            </div>
          ))
        ) : money.total_tax > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-console-label">Taxes</dt>
            <dd className="text-ink">{formatMoney(money.total_tax, currency)}</dd>
          </div>
        ) : null}
        <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3 font-semibold">
          <dt className="text-ink">Total</dt>
          <dd className="text-ink">{formatMoney(money.total_price, currency)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-console-label">Paid</dt>
          <dd className="text-ink">{formatMoney(money.total_paid, currency)}</dd>
        </div>
        {money.overpaid > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-console-label">Paid over the total</dt>
            <dd className="text-ink">{formatMoney(money.overpaid, currency)}</dd>
          </div>
        ) : null}
        <div className="mt-1 flex items-baseline justify-between gap-4 rounded-2xl neu-well px-4 py-3">
          <dt className="font-semibold text-ink">{due ? "Balance due" : "Balance"}</dt>
          <dd className={due ? "font-display text-[22px] text-brand" : "font-semibold text-done"}>
            {due ? formatMoney(money.balance_due, currency) : "Paid in full"}
          </dd>
        </div>
      </dl>
    </InfoSection>
  );
}

export function PaymentsSection({ reservation }: { reservation: ApiReservation }) {
  const timeZone = reservation.listing?.timezone;

  return (
    <InfoSection id="payments-heading" title="Payments">
      {reservation.payments.length === 0 ? (
        <p className="mt-3 text-[14px] text-console-label">No payments yet. Payments you make here or at the front desk show up in this list.</p>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-line">
          {reservation.payments.map((payment) => {
            const state = paymentState(payment.status, payment.refund_state);
            const currency = payment.currency.toUpperCase();
            return (
              <li key={payment.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 first:pt-0 last:pb-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full neu-well text-console-label">
                  <CreditCard className="size-[18px]" aria-hidden />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-[14.5px] font-semibold text-ink">
                    {paymentKind(payment.kind)}
                    {payment.method ? <span className="font-normal text-console-label"> · {humanize(payment.method)}</span> : null}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-console-label">
                    <span>{dateTime(payment.paid_at ?? payment.created_at, timeZone)}</span>
                    {payment.receipt_number ? (
                      <span className="inline-flex items-center gap-1">
                        <Receipt className="size-3.5" aria-hidden />
                        {payment.receipt_number}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[15px] font-semibold text-ink tabular-nums">{formatMoney(payment.amount, currency)}</span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-semibold", TONE_CLASSES[state.tone])}>{state.label}</span>
                  {payment.refunded > 0 ? (
                    <span className="text-[12px] text-console-label tabular-nums">{formatMoney(payment.refunded, currency)} refunded</span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </InfoSection>
  );
}
