"use client";

import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { cn } from "@/lib/utils";
import { usePaymentStep } from "../hooks/usePaymentStep";
import { isReceived } from "../utils/paymentState";

type PaymentTrackerProps = {
  code: string;
  paymentId: string;
  lastStage: string;
  receivedHref: string;
  failedHref: string;
};

export function PaymentTracker({ lastStage, ...payment }: PaymentTrackerProps) {
  const step = usePaymentStep(payment);
  const stages = ["Card accepted", "Charging your card", lastStage];
  const current = step && isReceived(step.state) ? 2 : 1;
  const bankUrl = step?.state === "action_required" ? step.actionUrl : null;

  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-5 rounded-[28px] neu-card px-5 py-10 sm:px-8">
      <h1 className="text-center font-display text-[26px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[34px]">
        {bankUrl ? "Your bank needs your approval" : "Processing your payment"}
      </h1>
      <p role="status" className="max-w-[420px] text-center text-[15px] leading-relaxed text-console-label">
        {bankUrl
          ? "Approve the payment with your bank, then come back to this page."
          : step?.takingLong
            ? "This is taking longer than usual. Please don’t pay again. Call the front desk if it doesn’t finish soon."
            : "This usually takes a few seconds. Please keep this page open."}
      </p>

      <ol className="flex w-full max-w-[380px] flex-col gap-4 rounded-[24px] neu-well p-5">
        {stages.map((label, index) => (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "flex items-center gap-3 text-[14.5px]",
              index <= current ? "font-semibold text-ink" : "text-console-label",
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden>
              {index < current ? <Check className="size-5 text-done" strokeWidth={3} /> : null}
              {index === current ? (
                <Loader2 className="size-5 animate-spin text-brand motion-reduce:animate-none" />
              ) : null}
              {index > current ? <span className="size-2 rounded-full bg-console-label/40" /> : null}
            </span>
            {label}
          </li>
        ))}
      </ol>

      {bankUrl ? (
        <Button asChild size="lg">
          <a href={bankUrl} target="_blank" rel="noopener noreferrer">
            Approve with your bank
          </a>
        </Button>
      ) : null}
    </div>
  );
}
