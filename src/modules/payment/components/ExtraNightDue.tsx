import type { ReactNode } from "react";
import { CalendarClock } from "lucide-react";
import { formatMoney } from "@/lib/utils";
import type { ApiPayLaterPlan } from "@/modules/reservations/types";
import { dueLabel } from "../utils/stayTimes";

type ExtraNightDueProps = {
  amount: number;
  currency: string;
  plan: ApiPayLaterPlan;
  timeZone: string | null;
  children: ReactNode;
};

export function ExtraNightDue({ amount, currency, plan, timeZone, children }: ExtraNightDueProps) {
  return (
    <section
      aria-labelledby="balance-due"
      className="flex max-w-[560px] flex-col gap-5 rounded-[28px] neu-well p-5 sm:p-7"
    >
      <h2 id="balance-due" className="flex items-center gap-2 text-lg font-bold text-ink">
        <CalendarClock className="size-5 text-brand" aria-hidden />
        Your extra night
      </h2>
      <p className="text-[14.5px] text-console-label">
        {plan.overdue ? "It was due " : "It is due "}
        <strong className="text-ink">{dueLabel(plan.due_at, timeZone)}</strong>. {formatMoney(amount, currency)} is left
        to pay.
      </p>
      {children}
    </section>
  );
}
