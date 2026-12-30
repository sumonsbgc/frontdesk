"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { useFollowPayment } from "@/modules/payment/hooks/useFollowPayment";
import type { PaymentStep } from "@/modules/payment/types/payment.types";
import { isSettled } from "@/modules/payment/utils/paymentState";

export function DepositTracker({ code, paymentId }: { code: string; paymentId: string }) {
  const router = useRouter();
  const onStep = useCallback(
    ({ state }: PaymentStep) => {
      if (!isSettled(state)) return false;
      router.refresh();
      return true;
    },
    [router],
  );
  const onLost = useCallback(() => router.refresh(), [router]);
  const step = useFollowPayment({ code, paymentId, onStep, onLost });
  const bankUrl = step?.state === "action_required" ? step.actionUrl : null;
  const Icon = bankUrl ? ShieldCheck : Loader2;

  return (
    <section className="flex flex-col items-start gap-4 rounded-[28px] neu-card p-5 sm:p-7">
      <Icon className={bankUrl ? "size-6 text-brand" : "size-6 animate-spin text-brand motion-reduce:animate-none"} aria-hidden />
      <div role="status">
        <h2 className="text-[18px] font-bold text-ink">{bankUrl ? "Your bank needs your approval" : "Setting up your deposit"}</h2>
        <p className="mt-1 text-[14px] text-console-label">
          {bankUrl
            ? "Approve the hold with your bank, then come back to this page."
            : step?.takingLong
              ? "This is taking longer than usual. Please don’t try again. Call the front desk if it doesn’t finish soon."
              : "This usually takes a few seconds. Please keep this page open."}
        </p>
      </div>
      {bankUrl ? (
        <Button asChild size="lg">
          <a href={bankUrl} target="_blank" rel="noopener noreferrer">
            Approve with your bank
          </a>
        </Button>
      ) : null}
    </section>
  );
}
