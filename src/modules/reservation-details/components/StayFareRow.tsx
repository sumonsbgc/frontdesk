"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn, formatMoney } from "@/lib/utils";
import type { ApiInvoiceItem } from "@/modules/reservations/types";

export function StayFareRow({ items, currency }: { items: ApiInvoiceItem[]; currency: string }) {
  const [open, setOpen] = useState(false);
  const partsId = useId();
  const total = items.reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100;
  const parts = items.length > 1 ? items : [];

  return (
    <>
      <div className="flex justify-between gap-4 text-[14.5px] leading-snug font-semibold text-ink">
        <dt className="flex items-center gap-1">
          Accommodation Fare
          {parts.length ? (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls={partsId}
              aria-label="Show what the accommodation fare is made of"
              className="-my-2 flex size-9 cursor-pointer items-center justify-center rounded-full text-console-label hover:text-ink"
            >
              <ChevronDown className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden />
            </button>
          ) : null}
        </dt>
        <dd className="tabular-nums">{formatMoney(total, currency)}</dd>
      </div>
      {parts.length ? (
        <div id={partsId} hidden={!open} className="border-l-2 border-line pl-3 text-[13px] text-console-label">
          {parts.map((item) => (
            <div key={item.id} className="flex justify-between gap-4 py-1">
              <dt>{item.stay_title ?? item.title}</dt>
              <dd>{formatMoney(item.amount, currency)}</dd>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
