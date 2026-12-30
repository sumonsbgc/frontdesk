import { CreditCard, Receipt } from "lucide-react";
import { PriceSlip, SlipItem, SlipItems, SlipSum, SlipSums, SlipTotal } from "@/components/frontdesk/PriceSlip";
import { cn, formatMoney } from "@/lib/utils";
import type { ApiReservation } from "@/modules/reservations/types";
import { TONE_CLASSES, dateTime, humanize, paymentKind, paymentState } from "../detailFormat";
import { InfoSection } from "./InfoSection";
import { StayFareRow } from "./StayFareRow";

const ACCOMMODATION_TYPE = "AF";

export function ChargesSection({ reservation }: { reservation: ApiReservation }) {
  const currency = reservation.currency.toUpperCase();
  const stay = reservation.invoice_items.filter((item) => item.normal_type === ACCOMMODATION_TYPE);
  const charges = reservation.invoice_items.filter((item) => !item.is_tax && item.normal_type !== ACCOMMODATION_TYPE);
  const taxes = reservation.invoice_items.filter((item) => item.is_tax);
  const { money } = reservation;
  const due = money.balance_due > 0;

  return (
    <InfoSection id="charges-heading" title="Charges">
      <div className="mt-5">
        <PriceSlip
          footer={
            <SlipTotal
              label={due ? "Balance due" : "Balance"}
              amount={due ? formatMoney(money.balance_due, currency) : "Paid in full"}
              tone={due ? "brand" : "done"}
            />
          }
        >
          <SlipItems>
            {stay.length ? <StayFareRow items={stay} currency={currency} /> : null}
            {charges.map((item) => (
              <SlipItem key={item.id} name={item.title} amount={formatMoney(item.amount, currency)} />
            ))}
          </SlipItems>
          <SlipSums>
            {taxes.length > 1 ? (
              taxes.map((item) => <SlipSum key={item.id} label={item.title} amount={formatMoney(item.amount, currency)} />)
            ) : money.total_tax > 0 ? (
              <SlipSum label="Taxes" amount={formatMoney(money.total_tax, currency)} />
            ) : null}
            <SlipSum label="Total" amount={formatMoney(money.total_price, currency)} />
            <SlipSum label="Paid" amount={formatMoney(money.total_paid, currency)} />
            {money.overpaid > 0 ? <SlipSum label="Paid over the total" amount={formatMoney(money.overpaid, currency)} /> : null}
          </SlipSums>
        </PriceSlip>
      </div>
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
