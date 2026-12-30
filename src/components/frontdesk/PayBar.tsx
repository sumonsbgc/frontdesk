import type { ReactNode } from "react";

type PayBarProps = { label?: string; amount?: string | null; loading?: boolean; notice?: ReactNode; children: ReactNode };

export function PayBar({ label = "Total", amount = null, loading = false, notice, children }: PayBarProps) {
  return (
    <div
      data-pay-bar
      className="fixed inset-x-0 bottom-0 z-20 border-t border-white/70 bg-console/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_22px_-12px_rgb(126_129_156/0.55)] backdrop-blur-md sm:px-6 lg:hidden"
    >
      <div className="mx-auto flex max-w-[720px] flex-col gap-2.5">
        {notice}
        <div className="flex items-center gap-4">
          {amount || loading ? (
            <div className="shrink-0">
              <p className="text-[12.5px] font-medium text-console-label">{label}</p>
              {loading ? (
                <span aria-hidden className="my-1 block h-5 w-20 animate-pulse rounded-full bg-mist/40" />
              ) : (
                <p className="font-display text-[21px] leading-7 font-bold tracking-[-0.02em] text-ink tabular-nums">{amount}</p>
              )}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
      </div>
    </div>
  );
}
