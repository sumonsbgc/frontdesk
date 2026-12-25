import { Check, ClipboardList, CreditCard, KeyRound } from "lucide-react";
import { cn, formatMoney } from "@/lib/utils";
import type { ApiChecklistItem, ChecklistKey } from "@/modules/reservations/types";

const COPY: Record<ChecklistKey, { title: string; icon: typeof Check }> = {
  check_in_form: { title: "Check-in form", icon: ClipboardList },
  balance: { title: "Balance", icon: CreditCard },
  door_code: { title: "Door code", icon: KeyRound },
};

function statusOf(item: ApiChecklistItem, currency: string): string {
  if (item.key === "check_in_form") return item.state === "done" ? "Submitted" : "Not started";
  if (item.key === "balance") {
    return item.state === "done" ? "Paid in full" : `${formatMoney(Number(item.detail ?? 0), currency.toUpperCase())} due`;
  }
  if (item.state === "done") return "Ready, open your doors from the Door Code tile";
  if (item.detail === "not_yet") return "From 4 PM on check-in day";
  if (item.detail === "stay_over") return "Your stay has ended";
  return "Ready once the steps above are done";
}

export function ArrivalChecklist({ items, currency }: { items: ApiChecklistItem[]; currency: string }) {
  return (
    <section aria-labelledby="checklist-heading" className="rounded-3xl border border-line bg-white p-2">
      <h2 id="checklist-heading" className="px-4 pt-3 pb-2 text-[12px] font-semibold tracking-[0.16em] text-stone uppercase">
        Before you arrive
      </h2>
      <ul className="flex flex-col">
        {items.map((item) => {
          const { title, icon: Icon } = COPY[item.key];
          const done = item.state === "done";
          return (
            <li key={item.key} className="flex items-center gap-3.5 rounded-2xl px-4 py-3.5">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full",
                  done ? "bg-done-soft text-done" : item.state === "todo" ? "bg-blush text-brand" : "bg-paper text-mist",
                )}
              >
                {done ? <Check className="size-[18px]" aria-hidden /> : <Icon className="size-[18px]" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink">{title}</p>
                <p className={cn("text-[13.5px]", done ? "text-done" : "text-stone")}>{statusOf(item, currency)}</p>
              </div>
              <span className="sr-only">{done ? "Done" : "To do"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
