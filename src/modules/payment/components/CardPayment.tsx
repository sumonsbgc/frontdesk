"use client";

import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { cn, formatMoney } from "@/lib/utils";
import { useCardPayment } from "../hooks/useCardPayment";
import type { PaymentMode } from "../types/payment.types";

type CardPaymentProps = {
  code: string;
  amount: number;
  currency: string;
  quoteId?: string | null;
  mode?: PaymentMode;
};

const CONTAINER_ID = "card-form";
const SKELETON_FIELD = "h-12 animate-pulse rounded-xl bg-white/70 motion-reduce:animate-none";

function CardFormSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="text-[13.5px] text-console-label">Preparing the card form…</span>
      <div className={SKELETON_FIELD} />
      <div className="grid grid-cols-2 gap-4">
        <div className={SKELETON_FIELD} />
        <div className={SKELETON_FIELD} />
      </div>
    </div>
  );
}

export function CardPayment({ code, amount, currency, quoteId = null, mode = "cart" }: CardPaymentProps) {
  const { form, isPaying, error, pay } = useCardPayment(CONTAINER_ID, {
    code,
    mode,
    quoteId,
    amount,
    currency,
  });
  const alert = form.problem ?? error;

  return (
    <div className="flex flex-col gap-4 [overflow-anchor:none]">
      {!form.isReady && !form.problem ? <CardFormSkeleton /> : null}
      <div
        className={cn("overflow-hidden rounded-2xl bg-white [&_iframe]:w-full", form.isReady ? "-mx-2 sm:mx-0 sm:p-2.5" : "h-0")}
      >
        <div id={CONTAINER_ID} />
      </div>
      {alert ? (
        <p role="alert" className="rounded-xl neu-well px-3 py-2.5 text-[13px] text-brand-deep">
          {alert}
        </p>
      ) : null}
      {form.problem ? (
        <Button size="lg" onClick={form.reload}>
          Try again
        </Button>
      ) : (
        <Button size="lg" disabled={!form.isReady || isPaying} onClick={() => void pay()}>
          {isPaying ? <Loader2 className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
          {isPaying ? "Processing…" : `Pay ${formatMoney(amount, currency)}`}
        </Button>
      )}
      <p className="flex items-center gap-2 text-[12px] text-console-label">
        <Lock className="size-3.5 shrink-0" aria-hidden />
        Card details are encrypted and never touch our servers.
      </p>
    </div>
  );
}
