import Link from "next/link";
import { CreditCard } from "lucide-react";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import type { ApiAddOn } from "@/modules/catalog/types";
import { OrderSummary } from "@/modules/cart/components/OrderSummary";
import type { ApiChargeQuote } from "@/modules/cart/types";
import { heldUntil } from "../utils/stayTimes";
import { CardPayment } from "./CardPayment";

type CartPaymentProps = {
  code: string;
  cart: ApiChargeQuote;
  addOns: ApiAddOn[];
  nights: number;
  timeZone: string | null;
};

export function CartPayment({ code, cart, addOns, nights, timeZone }: CartPaymentProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <section aria-labelledby="pay-by-card" className="flex flex-col gap-5 rounded-[28px] neu-well p-5 sm:p-7">
        <h2 id="pay-by-card" className="flex items-center gap-2 text-lg font-bold text-ink">
          <CreditCard className="size-5 text-brand" aria-hidden />
          Pay by card
        </h2>
        <CardPayment
          key={cart.id}
          code={code}
          quoteId={cart.id}
          amount={cart.totals.due_now}
          currency={cart.currency.toUpperCase()}
        />
        <p className="text-[12.5px] text-console-label">
          Prices are held until {heldUntil(cart.expires_at, timeZone)}. Nothing is added to your stay until you pay.
        </p>
      </section>

      <aside aria-label="Order summary" className="order-first flex flex-col gap-4 lg:sticky lg:top-6 lg:order-none">
        <OrderSummary code={code} cart={cart} addOns={addOns} nights={nights} />
        <Link href={GUEST_HOME_PATH} className="text-center text-[14px] font-semibold text-brand hover:text-brand-deep">
          Add more items
        </Link>
      </aside>
    </div>
  );
}
