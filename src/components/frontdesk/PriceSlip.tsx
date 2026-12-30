import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const TORN_EDGE: CSSProperties = {
  maskImage: "conic-gradient(from -45deg at bottom, transparent, black 1deg 89deg, transparent 90deg)",
  maskSize: "14px 100%",
  maskPosition: "50% 0",
};

export function PriceSlip({ children, footer, busy = false }: { children: ReactNode; footer?: ReactNode; busy?: boolean }) {
  return (
    <div aria-busy={busy}>
      <div aria-hidden className="h-4 rounded-full bg-[#dcdce5] shadow-[inset_2px_3px_6px_rgb(126_129_156/0.6),inset_-1px_-1px_3px_rgb(255_255_255/0.9)]" />
      <div className="relative mx-3 -mt-2 drop-shadow-[0_8px_10px_rgb(126_129_156/0.3)]">
        <div style={TORN_EDGE} className="bg-linear-to-b from-[#e9e9f0] via-white via-[14px] to-white px-4 pt-6 pb-7 sm:px-5">
          {children}
        </div>
      </div>
      {footer}
    </div>
  );
}

export function SlipItems({ children }: { children: ReactNode }) {
  return <dl className="flex flex-col gap-3.5">{children}</dl>;
}

type SlipItemProps = { name: ReactNode; detail?: ReactNode; amount: string; muted?: boolean; action?: ReactNode };

export function SlipItem({ name, detail, amount, muted = false, action }: SlipItemProps) {
  return (
    <div className="flex animate-rise items-start justify-between gap-4">
      <dt className="min-w-0">
        <span className="block text-[14.5px] leading-snug font-semibold text-ink">{name}</span>
        {detail ? <span className="mt-0.5 block text-[12.5px] leading-snug text-console-label first-letter:uppercase">{detail}</span> : null}
      </dt>
      <dd className="flex shrink-0 items-start gap-1">
        <span className={cn("text-[14.5px] leading-snug font-semibold tabular-nums", muted ? "text-console-label" : "text-ink")}>{amount}</span>
        {action ? <span className="-my-2 -mr-2.5">{action}</span> : null}
      </dd>
    </div>
  );
}

export function SlipSums({ children }: { children: ReactNode }) {
  return <dl className="mt-4 flex flex-col gap-2.5 border-t-2 border-dotted border-line pt-4">{children}</dl>;
}

export function SlipSum({ label, amount, loading = false }: { label: ReactNode; amount: string; loading?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 text-[15px] leading-snug font-semibold text-ink">
      <dt className="min-w-0">{label}</dt>
      <dd className="shrink-0 tabular-nums">{loading ? <span aria-hidden className="my-1 block h-3 w-14 animate-pulse rounded-full bg-mist/40" /> : amount}</dd>
    </div>
  );
}

type SlipTotalProps = { label: string; amount: string; loading?: boolean; tone?: "ink" | "brand" | "done" };

const TOTAL_TONES = { ink: "text-ink", brand: "text-brand", done: "text-done" };

export function SlipTotal({ label, amount, loading = false, tone = "ink" }: SlipTotalProps) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 rounded-[20px] neu-well px-5 py-4">
      <span className="text-[15px] font-semibold text-ink">{label}</span>
      {loading ? (
        <span aria-hidden className="my-1 h-7 w-28 animate-pulse rounded-full bg-mist/40" />
      ) : (
        <span className={cn("font-display text-[27px] leading-9 font-bold tracking-[-0.02em] tabular-nums", TOTAL_TONES[tone])}>{amount}</span>
      )}
    </div>
  );
}
