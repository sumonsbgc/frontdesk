import { Check, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApiCheckInDetails, ApiChecklistItem, ArrivalState, IdReview } from "@/modules/reservations/types";

type Tone = "todo" | "waiting" | "problem" | "done";

type Step = { label: string; done: boolean; note: string; tone?: Tone };

const ID_NOTES: Record<IdReview, string> = {
  approved: "Approved",
  pending: "Waiting for review",
  rejected: "Needs a new photo",
};

const ARRIVAL_NOTES: Record<ArrivalState, string> = {
  expected: "Not yet",
  checked_in: "Welcome in",
  checked_out: "Checked out",
};

function idNote(details: ApiCheckInDetails): string {
  if (details.id_document.review) return ID_NOTES[details.id_document.review];
  return details.id_document.submitted ? ID_NOTES.pending : "Not submitted";
}

function protectionStep(details: ApiCheckInDetails, item: ApiChecklistItem | undefined): Step {
  if (details.security_deposit_held) return { label: "Damage protection", done: true, note: "Deposit held" };
  if (item?.state === "done") return { label: "Damage protection", done: true, note: "Waiver paid" };
  return { label: "Damage protection", done: false, note: item?.state === "todo" ? "Not paid yet" : "Not set up" };
}

function idTone(details: ApiCheckInDetails): Tone {
  const { review, submitted } = details.id_document;
  if (review === "approved") return "done";
  if (review === "rejected") return "problem";
  return review === "pending" || submitted ? "waiting" : "todo";
}

function toneOf(step: Step): Tone {
  return step.tone ?? (step.done ? "done" : "todo");
}

const BADGE: Record<Tone, string> = {
  done: "bg-done text-white shadow-pilot-green",
  waiting: "bg-review text-white shadow-pilot-amber",
  problem: "bg-brand text-white shadow-pilot-red",
  todo: "neu-well text-mist",
};

const NOTE: Record<Tone, string> = {
  done: "text-done",
  waiting: "text-review",
  problem: "text-brand",
  todo: "text-console-label",
};

function stepsOf(details: ApiCheckInDetails, protection: ApiChecklistItem | undefined): Step[] {
  return [
    { label: "Check-in form", done: details.form_submitted, note: details.form_submitted ? "Submitted" : "Not submitted" },
    { label: "Photo ID", done: details.id_document.review === "approved", note: idNote(details), tone: idTone(details) },
    { label: "Agreement", done: details.agreement_signed, note: details.agreement_signed ? "Signed" : "Not signed" },
    protectionStep(details, protection),
    { label: "Checked in", done: details.arrival !== "expected", note: ARRIVAL_NOTES[details.arrival] },
  ];
}

export function ArrivalTrack({ details, protection }: { details: ApiCheckInDetails; protection?: ApiChecklistItem }) {
  const steps = stepsOf(details, protection);
  const completed = steps.filter((step) => step.done).length;

  return (
    <section aria-labelledby="arrival-heading" className="rounded-[28px] neu-card p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="arrival-heading" className="text-[12px] font-semibold tracking-[0.16em] text-console-label uppercase">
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
            <span className={cn("relative flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold", BADGE[toneOf(step)])}>
              {toneOf(step) === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
              {toneOf(step) === "waiting" ? <Clock className="size-4" strokeWidth={2.5} aria-hidden /> : null}
              {toneOf(step) === "problem" ? <X className="size-4" strokeWidth={3} aria-hidden /> : null}
              {toneOf(step) === "todo" ? index + 1 : null}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[14px] font-semibold text-ink">{step.label}</span>
              <span className={cn("text-[12.5px]", NOTE[toneOf(step)])}>{step.note}</span>
            </span>
            <span className="sr-only">{step.done ? "Done" : toneOf(step) === "waiting" ? "Waiting" : "To do"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
