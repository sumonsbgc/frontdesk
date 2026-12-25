import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { OVERVIEW_PATH } from "@/lib/auth/constants";
import { cartCount, getCart } from "../services/cart.service";

export async function CartButton({ code }: { code: string }) {
  const cart = await getCart(code);
  const count = cartCount(cart);

  return (
    <Link
      href={OVERVIEW_PATH}
      aria-label={count === 0 ? "Cart, empty" : `Cart, ${count} item${count === 1 ? "" : "s"}`}
      className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-ink transition-colors hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ShoppingBag className="size-5" aria-hidden />
      {count > 0 ? (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white tabular-nums">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

export function CartButtonSkeleton() {
  return <div className="size-12 shrink-0 animate-pulse rounded-2xl bg-paper" aria-hidden />;
}
