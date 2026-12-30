import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { CardReader } from "./CardReader";

type PaymentStageProps = {
  title: string;
  body: string;
  amount?: string | null;
  isPaused?: boolean;
  children?: ReactNode;
};

export const PAYMENT_SCREEN = "fixed inset-0 z-40 overflow-y-auto bg-console outline-none";

export function PaymentStage({ title, body, amount = null, isPaused = false, children }: PaymentStageProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-7 px-5 py-8 text-center sm:gap-9">
      <CardReader isPaused={isPaused} />
      <div role="status" className="flex max-w-[600px] flex-col items-center gap-3">
        <p className="font-display text-[34px] leading-[1.06] font-bold tracking-[-0.03em] text-balance text-ink sm:text-[52px]">{title}</p>
        {amount ? <p className="font-display text-[24px] font-bold text-brand tabular-nums">{amount}</p> : null}
        <p className="max-w-[460px] text-[16px] leading-relaxed text-pretty text-console-label">{body}</p>
      </div>
      {children}
      <p className="flex max-w-[460px] items-start gap-3 rounded-[20px] bg-warn-soft px-5 py-4 text-left text-[15px] leading-snug font-semibold text-ink">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
        Keep this page open. Don’t refresh, go back or close your browser until this finishes.
      </p>
    </div>
  );
}

export function PaymentStageSkeleton() {
  return (
    <div className={PAYMENT_SCREEN}>
      <PaymentStage title="Processing your payment" body="This usually takes a few seconds." />
    </div>
  );
}
