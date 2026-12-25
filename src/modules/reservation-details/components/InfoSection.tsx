import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type InfoRow = { label: string; value: ReactNode; wide?: boolean };

type InfoSectionProps = {
  id: string;
  title: string;
  rows?: InfoRow[];
  children?: ReactNode;
  className?: string;
};

export function InfoSection({ id, title, rows, children, className }: InfoSectionProps) {
  const shown = (rows ?? []).filter((row) => row.value !== null && row.value !== undefined && row.value !== "");

  return (
    <section aria-labelledby={id} className={cn("rounded-3xl border border-line bg-white p-5 sm:p-6", className)}>
      <h2 id={id} className="text-[12px] font-semibold tracking-[0.16em] text-stone uppercase">
        {title}
      </h2>
      {shown.length > 0 ? (
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {shown.map((row) => (
            <div key={row.label} className={cn("flex min-w-0 flex-col gap-0.5", row.wide && "sm:col-span-2")}>
              <dt className="text-[12.5px] text-stone">{row.label}</dt>
              <dd className="text-[15px] font-medium break-words text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  );
}
