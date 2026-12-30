"use client";

import { useState, useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { useCartActivityWhile } from "../cartActivity";
import { restoreCart } from "../actions/cart.actions";

export function RestoreCart({ code }: { code: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useCartActivityWhile(pending);

  const restore = () =>
    startTransition(async () => {
      const result = await runAction(() => restoreCart(code));
      setError(result.ok ? null : result.message);
    });

  return (
    <div className="flex flex-col items-center gap-2">
      <Button type="button" onClick={restore} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
        {pending ? "Adding…" : "Add these again"}
      </Button>
      {error ? (
        <p role="alert" className="max-w-[320px] text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
