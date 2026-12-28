import { formatMoney, pluralize } from "@/lib/utils";
import { cartCount, getCart, getExpiredCart } from "../services/cart.service";
import type { ApiChargeQuote } from "../types";
import { CartMenu, type CartMenuLine } from "./CartMenu";

function menuLines(cart: ApiChargeQuote): CartMenuLine[] {
  const currency = cart.currency.toUpperCase();
  const stay = cart.accommodation
    ? [
        {
          key: "stay",
          title: cart.pay_later ? "Extra night, pay later" : "Extend stay",
          detail: pluralize(cart.accommodation.nights_added, "extra night", "extra nights"),
          amount: cart.accommodation.amount,
        },
        ...(cart.stay_items ?? []).map((item, index) => ({
          key: `stay-item-${index}`,
          title: item.title,
          detail: "For the extra nights",
          amount: item.amount,
        })),
      ]
    : [];

  return [
    ...stay,
    ...cart.items.map((item, index) => ({
      key: `${item.add_on_item_id ?? "item"}-${index}`,
      title: item.title,
      detail: item.quantity && item.quantity > 1 ? `${item.quantity} × ${formatMoney(item.unit_amount, currency)}` : null,
      amount: item.amount,
    })),
  ];
}

export async function CartButton({ code }: { code: string }) {
  const [cart, expired] = await Promise.all([getCart(code), getExpiredCart(code)]);

  return (
    <CartMenu
      count={cartCount(cart)}
      lines={cart ? menuLines(cart) : []}
      tax={cart?.totals.total_tax ?? 0}
      dueNow={cart?.totals.due_now ?? 0}
      currency={(cart?.currency ?? "usd").toUpperCase()}
      expired={expired !== null}
    />
  );
}

export function CartButtonSkeleton() {
  return <div className="size-14 shrink-0 animate-pulse rounded-full key-surface shadow-key" aria-hidden />;
}
