import Image from "next/image";
import { CalendarClock, CalendarPlus } from "lucide-react";
import { formatMoney, pluralize } from "@/lib/utils";
import type { ApiAddOn, ApiAddOnItem } from "@/modules/catalog/types";
import type { ApiChargeQuote, ApiQuoteItem, ApiQuoteStayItem } from "../types";
import { RemoveItem } from "./RemoveItem";

type OrderSummaryProps = {
  code: string;
  cart: ApiChargeQuote;
  addOns: ApiAddOn[];
  nights: number;
};

type Found = { addOn: ApiAddOn; item: ApiAddOnItem };

function findItem(addOns: ApiAddOn[], itemId: string | null): Found | null {
  for (const addOn of addOns) {
    const item = addOn.items.find((candidate) => candidate.id === itemId);
    if (item) return { addOn, item };
  }
  return null;
}

function detailOf(line: ApiQuoteItem, found: Found | null, nights: number): string {
  const quantity = line.quantity ?? 0;
  if (found?.item.per === "pet" && found.item.frequency !== "per_night" && quantity > 0) {
    return `${pluralize(quantity, "pet", "pets")} × ${formatMoney(line.unit_amount)}, once`;
  }
  if (found?.item.per === "pet" && quantity > 0) {
    const pets = Math.max(1, Math.round(quantity / Math.max(1, nights)));
    return `${pluralize(pets, "pet", "pets")} × ${formatMoney(line.unit_amount)} × ${pluralize(nights, "night", "nights")}`;
  }
  if (found?.item.frequency === "per_night" && quantity > 0) {
    return `${formatMoney(line.unit_amount)} × ${pluralize(quantity, "night", "nights")}`;
  }
  return found && found.addOn.name !== line.title ? found.addOn.name : "Once for your stay";
}

function stayItemDetail(line: ApiQuoteStayItem, found: Found | null, nightsAdded: number): string {
  const nights = Math.abs(nightsAdded);
  const nightsText = pluralize(nights, nightsAdded < 0 ? "night removed" : "extra night", nightsAdded < 0 ? "nights removed" : "extra nights");
  if (found?.item.per === "pet" && nights > 0) {
    const pets = Math.max(1, Math.round(Math.abs(line.quantity_added) / nights));
    return `${pluralize(pets, "pet", "pets")} × ${formatMoney(line.unit_amount)} × ${nightsText}`;
  }
  return `${formatMoney(line.unit_amount)} × ${nightsText}`;
}

function shortDate(day: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

export function OrderSummary({ code, cart, addOns, nights }: OrderSummaryProps) {
  const currency = cart.currency.toUpperCase();
  const payLater = cart.pay_later ?? null;

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col divide-y divide-line rounded-[28px] neu-well">
        {cart.accommodation ? (
          <li className="flex items-center gap-3 p-4 sm:gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl neu-card text-brand sm:size-12">
              <CalendarPlus className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-ink">
                {payLater ? "Extra night, pay later" : "Extend stay"}
              </p>
              <p className="text-[13px] text-console-label">
                {pluralize(cart.accommodation.nights_added, "extra night", "extra nights")} · check out{" "}
                {shortDate(cart.accommodation.check_out)}
              </p>
            </div>
            <span className="text-[15px] font-semibold text-ink tabular-nums">
              {formatMoney(cart.accommodation.amount, currency)}
            </span>
            <RemoveItem
              code={code}
              itemId={null}
              name={payLater ? "pay later" : "the extra nights"}
              payLater={Boolean(payLater)}
            />
          </li>
        ) : null}
        {cart.accommodation
          ? (cart.stay_items ?? []).map((line, index) => {
              const found = findItem(addOns, line.add_on_item_id);
              const image = found?.item.imageUrl ?? found?.addOn.imageUrl ?? null;
              return (
                <li key={`stay-${line.add_on_item_id ?? line.title}-${index}`} className="flex items-center gap-3 p-4 sm:gap-4">
                  <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl neu-card text-brand sm:size-12">
                    {image ? <Image src={image} alt="" fill sizes="48px" className="object-contain p-1.5" /> : <CalendarPlus className="size-5" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-ink">{line.title}</p>
                    <p className="text-[13px] text-console-label">{stayItemDetail(line, found, cart.accommodation?.nights_added ?? 0)}</p>
                  </div>
                  <span className="text-[15px] font-semibold text-ink tabular-nums">{formatMoney(line.amount, currency)}</span>
                </li>
              );
            })
          : null}
        {cart.items.map((line, index) => {
          const found = findItem(addOns, line.add_on_item_id);
          const image = found?.item.imageUrl ?? found?.addOn.imageUrl ?? null;
          return (
            <li key={line.add_on_item_id ?? index} className="flex items-center gap-3 p-4 sm:gap-4">
              <span className="relative size-11 shrink-0 rounded-xl neu-card sm:size-12">
                {image ? <Image src={image} alt="" fill sizes="48px" className="object-contain p-1.5" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink">{line.title}</p>
                <p className="text-[13px] text-console-label">{detailOf(line, found, nights)}</p>
              </div>
              <span className="text-[15px] font-semibold text-ink tabular-nums">
                {formatMoney(line.amount, currency)}
              </span>
              {line.add_on_item_id && !payLater ? (
                <RemoveItem code={code} itemId={line.add_on_item_id} name={line.title} />
              ) : null}
            </li>
          );
        })}
      </ul>

      <dl className="flex flex-col gap-2.5 rounded-3xl neu-well p-5 text-[15px] tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-console-label">Subtotal</dt>
          <dd className="font-semibold text-ink">{formatMoney(cart.totals.sub_total, currency)}</dd>
        </div>
        {cart.taxes.map((tax) => (
          <div key={tax.title} className="flex justify-between gap-4">
            <dt className="text-console-label">{tax.title}</dt>
            <dd className="text-ink">{formatMoney(tax.amount, currency)}</dd>
          </div>
        ))}
        {cart.taxes.length > 1 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-console-label">Total tax</dt>
            <dd className="text-ink">{formatMoney(cart.totals.total_tax, currency)}</dd>
          </div>
        ) : null}
        {payLater ? (
          <>
            <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3">
              <dt className="text-console-label">Total</dt>
              <dd className="text-ink">{formatMoney(payLater.pay_now + payLater.pay_later, currency)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="flex items-center gap-1.5 text-console-label">
                <CalendarClock className="size-4" aria-hidden />
                Pay by check-out, {shortDate(payLater.due_on)}
              </dt>
              <dd className="text-ink">{formatMoney(payLater.pay_later, currency)}</dd>
            </div>
          </>
        ) : null}
        <div
          className={
            payLater
              ? "flex items-baseline justify-between gap-4"
              : "mt-1 flex items-baseline justify-between gap-4 border-t border-line pt-3"
          }
        >
          <dt className="font-bold text-ink">{payLater ? "Due now" : "Total"}</dt>
          <dd className="text-[22px] font-bold text-brand">{formatMoney(cart.totals.due_now, currency)}</dd>
        </div>
      </dl>
    </div>
  );
}
