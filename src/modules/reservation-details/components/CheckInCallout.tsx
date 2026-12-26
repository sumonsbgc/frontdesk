import Link from "next/link";
import { ArrowRight, CircleCheck, ClipboardList, IdCard, Lock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { cn } from "@/lib/utils";
import { CLOSED_CHECK_IN_COPY, checkInClosedReason } from "@/modules/check-in/utils/closedReason";
import type { ApiCheckInProgress, ApiReservation } from "@/modules/reservations/types";

type Look = {
  tone: "todo" | "done" | "alert" | "closed";
  title: string;
  body: string;
  action: string | null;
  icon: typeof ClipboardList;
};

function lookOf(progress: ApiCheckInProgress, reservation: ApiReservation): Look {
  if (progress.status === "submitted" && progress.id_review === "rejected" && progress.open) {
    return {
      tone: "alert",
      title: "Your photo ID needs another look",
      body: progress.id_message
        ? `${progress.id_message} Upload a new photo so we can release your door code.`
        : "Upload a new photo of your ID so we can release your door code.",
      action: "Upload a new ID",
      icon: IdCard,
    };
  }

  if (progress.status === "submitted") {
    return {
      tone: "done",
      title: "Check-in form submitted",
      body: progress.open
        ? "Thank you. You can still update your contact details, cars and guests."
        : "Thank you for checking in with us.",
      action: progress.open ? "View or edit" : "View",
      icon: CircleCheck,
    };
  }

  if (!progress.open) {
    return { tone: "closed", ...CLOSED_CHECK_IN_COPY[checkInClosedReason(reservation)], action: null, icon: Lock };
  }

  if (progress.status === "in_progress") {
    return {
      tone: "todo",
      title: "Finish your check-in",
      body: `You are part way through: ${progress.step} of ${progress.steps} steps done. Pick up where you left off.`,
      action: "Continue check-in",
      icon: ClipboardList,
    };
  }

  return {
    tone: "todo",
    title: "Check-in form not submitted",
    body: "Complete online check-in before you arrive. It takes about five minutes: your details, the house rules, a photo ID and damage protection.",
    action: "Start check-in",
    icon: ClipboardList,
  };
}

const TONES: Record<Look["tone"], { box: string; icon: string }> = {
  todo: { box: "border-brand/25 bg-blush", icon: "bg-brand text-white" },
  alert: { box: "border-brand/25 bg-blush", icon: "bg-brand text-white" },
  done: { box: "border-line bg-white", icon: "bg-done text-white" },
  closed: { box: "border-line bg-paper", icon: "bg-white text-stone" },
};

export function CheckInCallout({ reservation }: { reservation: ApiReservation }) {
  const code = reservation.confirmation_code;
  const progress = reservation.check_in_progress;
  const look = lookOf(progress, reservation);
  const tone = TONES[look.tone];
  const Icon = look.icon;
  const href = `/reservations/${encodeURIComponent(code)}/check-in`;
  const primary = look.tone === "todo" || look.tone === "alert";

  return (
    <section
      aria-labelledby="check-in-callout"
      className={cn("flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6", tone.box)}
    >
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", tone.icon)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="check-in-callout" className="text-[17px] font-bold text-ink">
          {look.title}
        </h2>
        <p className="mt-0.5 text-[14px] leading-snug text-stone">{look.body}</p>
        {progress.status === "in_progress" && progress.open ? (
          <div className="mt-3 flex gap-1" aria-hidden>
            {Array.from({ length: progress.steps }, (_, at) => (
              <span
                key={at}
                className={cn("h-1.5 flex-1 rounded-full", at < progress.step ? "bg-brand" : "bg-white")}
              />
            ))}
          </div>
        ) : null}
      </div>
      {look.action ? (
        <Button
          asChild
          variant={primary ? "primary" : "secondary"}
          size={primary ? "lg" : "md"}
          className="w-full sm:w-auto"
        >
          <Link href={href}>
            {look.action}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ) : null}
    </section>
  );
}
