"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { runAction } from "@/lib/api/errors/runAction";
import { useCartActivityWhile } from "../cartActivity";
import { removeExtension, removeFromCart, removePayLater } from "../actions/cart.actions";

export function RemoveItem({
  code,
  itemId,
  name,
  payLater = false,
}: {
  code: string;
  itemId: string | null;
  name: string;
  payLater?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useCartActivityWhile(pending);

  const remove = () => {
    if (payLater) return removePayLater(code);
    return itemId ? removeFromCart(code, [itemId]) : removeExtension(code);
  };

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await runAction(remove);
            setError(result.ok ? null : result.message);
          })
        }
        className="rounded-full p-2 text-mist transition-colors hover:bg-white/60 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-40"
        aria-label={`Remove ${name}`}
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
      </button>
      {error ? (
        <p role="alert" className="text-[12px] text-brand-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
