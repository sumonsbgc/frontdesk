import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApiCheckInDetails } from "@/modules/reservations/types";

type Step = { label: string; done: boolean; note: string };

function stepsOf(details: ApiCheckInDetails): Step[] {
  return [
    { label: "Check-in form", done: details.form_submitted, note: details.form_submitted ? "Submitted" : "Not submitted" },
    {
      label: "Photo ID",
      done: details.id_document.verified,
      note: details.id_document.verified ? "Verified" : details.id_document.submitted ? "Waiting for review" : "Not submitted",
    },
    { label: "Agreement", done: details.agreement_signed, note: details.agreement_signed ? "Signed" : "Not signed" },
    { label: "Deposit", done: details.deposit_secured, note: details.deposit_secured ? "Secured" : "Not secured" },
    { label: "Checked in", done: details.checked_in, note: details.checked_in ? "Welcome in" : "Not yet" },
  ];
}

export function ArrivalTrack({ details }: { details: ApiCheckInDetails }) {
  const steps = stepsOf(details);
  const completed = steps.filter((step) => step.done).length;

  return (
    <section aria-labelledby="arrival-heading" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="arrival-heading" className="text-[12px] font-semibold tracking-[0.16em] text-stone uppercase">
          Arrival
        </h2>
        <p className="text-[13px] font-semibold text-ink tabular-nums">
          {completed} of {steps.length} done
        </p>
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-0">
        {steps.map((step, index) => (
          <li key={step.label} className="relative flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5 sm:pr-3">
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute top-[13px] left-[30px] hidden h-0.5 w-[calc(100%-34px)] rounded-full sm:block",
                  step.done && steps[index + 1]?.done ? "bg-done" : "bg-line",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold",
                step.done ? "bg-done text-white" : "border-2 border-line bg-white text-mist",
              )}
            >
              {step.done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : index + 1}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[14px] font-semibold text-ink">{step.label}</span>
              <span className={cn("text-[12.5px]", step.done ? "text-done" : "text-stone")}>{step.note}</span>
            </span>
            <span className="sr-only">{step.done ? "Done" : "To do"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
