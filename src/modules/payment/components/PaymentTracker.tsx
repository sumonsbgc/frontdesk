"use client";

import { Check, Loader2, ShieldCheck } from "lucide-react";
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
  const stages = ["Payment started", "Processing the payment", lastStage];
  const current = step && isReceived(step.state) ? 2 : 1;
  const bankUrl = step?.state === "action_required" ? step.actionUrl : null;

  return (
    <section className="flex min-h-[calc(100dvh-64px)] items-center justify-center py-10 sm:min-h-0 sm:py-14">
      <div className="flex w-full max-w-[560px] animate-rise flex-col items-center gap-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-white py-1 pr-4 pl-1 text-[13.5px] font-semibold text-ink shadow-key-sm">
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full text-white",
              bankUrl ? "bg-warn" : "bg-brand",
            )}
          >
            {bankUrl ? (
              <ShieldCheck className="size-3.5" strokeWidth={3} aria-hidden />
            ) : (
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" strokeWidth={3} aria-hidden />
            )}
          </span>
          {bankUrl ? "Action needed" : "Payment in progress"}
        </span>
        <h1 className="font-display text-[36px] leading-[1.06] font-bold tracking-[-0.03em] text-balance text-ink sm:text-[52px]">
          {bankUrl ? "Your bank needs your approval" : "Processing your payment"}
        </h1>
        <p role="status" className="max-w-[460px] text-[16.5px] leading-relaxed text-pretty text-console-label">
          {bankUrl
            ? "Approve the payment with your bank, then come back to this page."
            : step?.takingLong
              ? "This is taking longer than usual. Please don’t pay again. Call the front desk if it doesn’t finish soon."
              : "This usually takes a few seconds. Please keep this page open."}
        </p>

        <ol className="flex w-full max-w-[420px] flex-col gap-1 rounded-[28px] neu-well p-3 text-left">
          {stages.map((label, index) => (
            <li
              key={label}
              aria-current={index === current ? "step" : undefined}
              className={cn(
                "flex items-center gap-4 rounded-[20px] px-4 py-3.5 text-[15.5px] transition-colors",
                index === current && "bg-white/70 shadow-key-sm",
                index <= current ? "font-semibold text-ink" : "text-console-label",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  index < current && "bg-done text-white",
                  index === current && "bg-brand text-white",
                  index > current && "bg-line/70",
                )}
                aria-hidden
              >
                {index < current ? <Check className="size-4" strokeWidth={3} /> : null}
                {index === current ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> : null}
                {index > current ? <span className="size-1.5 rounded-full bg-console-label/60" /> : null}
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
        ) : (
          <p className="text-[13.5px] text-console-label">Please don’t close this page or pay again.</p>
        )}
      </div>
    </section>
  );
}
