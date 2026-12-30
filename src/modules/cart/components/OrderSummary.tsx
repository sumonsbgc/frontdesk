import { PriceSlip, SlipItem, SlipItems, SlipSum, SlipSums, SlipTotal } from "@/components/frontdesk/PriceSlip";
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
    <PriceSlip footer={<SlipTotal label={payLater ? "Due now" : "Total"} amount={formatMoney(cart.totals.due_now, currency)} />}>
      <SlipItems>
        {cart.accommodation ? (
          <SlipItem
            name={payLater ? "Extra night, pay later" : "Extend stay"}
            detail={`${pluralize(cart.accommodation.nights_added, "extra night", "extra nights")} · check out ${shortDate(cart.accommodation.check_out)}`}
            amount={formatMoney(cart.accommodation.amount, currency)}
            action={<RemoveItem code={code} itemId={null} name={payLater ? "pay later" : "the extra nights"} payLater={Boolean(payLater)} />}
          />
        ) : null}
        {cart.accommodation
          ? (cart.stay_items ?? []).map((line, index) => (
              <SlipItem
                key={`stay-${line.add_on_item_id ?? line.title}-${index}`}
                name={line.title}
                detail={stayItemDetail(line, findItem(addOns, line.add_on_item_id), cart.accommodation?.nights_added ?? 0)}
                amount={formatMoney(line.amount, currency)}
              />
            ))
          : null}
        {cart.items.map((line, index) => (
          <SlipItem
            key={line.add_on_item_id ?? index}
            name={line.title}
            detail={detailOf(line, findItem(addOns, line.add_on_item_id), nights)}
            amount={formatMoney(line.amount, currency)}
            action={line.add_on_item_id && !payLater ? <RemoveItem code={code} itemId={line.add_on_item_id} name={line.title} /> : null}
          />
        ))}
      </SlipItems>

      <SlipSums>
        <SlipSum label="Subtotal" amount={formatMoney(cart.totals.sub_total, currency)} />
        {cart.taxes.length === 0 ? <SlipSum label="Taxes" amount={formatMoney(cart.totals.total_tax, currency)} /> : null}
        {cart.taxes.map((tax) => (
          <SlipSum key={tax.title} label={tax.title} amount={formatMoney(tax.amount, currency)} />
        ))}
        {cart.taxes.length > 1 ? <SlipSum label="Total tax" amount={formatMoney(cart.totals.total_tax, currency)} /> : null}
        {payLater ? (
          <>
            <SlipSum label="Total" amount={formatMoney(payLater.pay_now + payLater.pay_later, currency)} />
            <SlipSum label={`Pay by check-out, ${shortDate(payLater.due_on)}`} amount={formatMoney(payLater.pay_later, currency)} />
          </>
        ) : null}
      </SlipSums>
    </PriceSlip>
  );
}
