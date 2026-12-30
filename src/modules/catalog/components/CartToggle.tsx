"use client";

import { useState, useTransition } from "react";
import { Loader2, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { addToCart, removeFromCart } from "@/modules/cart/actions/cart.actions";
import { useCartActivityWhile } from "@/modules/cart/cartActivity";
import type { CartLine } from "@/modules/cart/types";

type CartToggleProps = {
  code: string;
  lines: CartLine[];
  inCart: boolean;
  addLabel?: string;
  size?: "sm" | "md" | "lg";
};

export function CartToggle({ code, lines, inCart, addLabel = "Add to cart", size = "lg" }: CartToggleProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useCartActivityWhile(pending);

  const toggle = () => {
    const itemIds = lines.map((line) => line.itemId);
    return inCart ? removeFromCart(code, itemIds) : addToCart(code, lines);
  };

  const run = () =>
    startTransition(async () => {
      const result = await runAction(toggle);
      setError(result.ok ? null : result.message);
    });

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" size={size} variant={inCart ? "secondary" : "primary"} disabled={pending} onClick={run} className="w-full sm:w-auto">
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : inCart ? <X aria-hidden /> : <ShoppingCart aria-hidden />}
        {pending ? (inCart ? "Removing…" : "Adding…") : inCart ? "Remove from cart" : addLabel}
      </Button>
      {error ? (
        <p role="alert" className="text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
