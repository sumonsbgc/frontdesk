"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { cn } from "@/lib/utils";
import { saveCheckInDraftAction, submitCheckInAction } from "../actions/check-in.actions";
import { stepErrors, type StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInExtras, CheckInStep } from "../types";
import { AgreementStep } from "./AgreementStep";
import { DetailsStep } from "./DetailsStep";
import { DocumentStep } from "./DocumentStep";
import { ProtectionStep } from "./ProtectionStep";
import { ReviewStep } from "./ReviewStep";

const STEP_TITLES: Record<CheckInStep, string> = {
  details: "Your details",
  agreement: "Rules and agreement",
  document: "Photo ID",
  protection: "Damage protection",
  review: "Submit",
};

type CheckInWizardProps = {
  code: string;
  checkIn: ApiCheckIn;
  extras: CheckInExtras;
};

function initialAnswers(checkIn: ApiCheckIn): CheckInAnswers {
  const answers = { ...checkIn.answers };
  if (!answers.protection && !checkIn.protection.covered && checkIn.protection.default) answers.protection = checkIn.protection.default;
  if (!answers.document_type && checkIn.document?.declared_type) answers.document_type = checkIn.document.declared_type;
  return answers;
}

export function CheckInWizard({ code, checkIn, extras }: CheckInWizardProps) {
  const router = useRouter();
  const steps = checkIn.steps;
  const [index, setIndex] = useState(Math.max(0, steps.indexOf(checkIn.resume_step)));
  const [reached, setReached] = useState(Math.max(0, steps.indexOf(checkIn.resume_step)));
  const [answers, setAnswers] = useState<CheckInAnswers>(() => initialAnswers(checkIn));
  const [signature, setSignatureState] = useState<string | null>(checkIn.signature);
  const [document, setDocument] = useState<CheckInDocument | null>(checkIn.document);
  const [errors, setErrors] = useState<StepErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const signatureDirty = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const step = steps[index] ?? "details";
  const last = index === steps.length - 1;

  const update = useCallback((changes: Partial<CheckInAnswers>) => {
    setAnswers((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes)) {
        for (const errorKey of Object.keys(next)) if (errorKey === key || errorKey.startsWith(`${key}.`)) delete next[errorKey];
      }
      return next;
    });
  }, []);

  const setSignature = (value: string | null) => {
    signatureDirty.current = true;
    setSignatureState(value);
    setErrors((current) => {
      const next = { ...current };
      delete next.signature;
      return next;
    });
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const showFirstError = () =>
    window.requestAnimationFrame(() => topRef.current?.querySelector("[data-field-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
  const shownStep = useRef(index);

  useEffect(() => {
    if (shownStep.current === index) return;
    shownStep.current = index;
    scrollTop();
  }, [index]);

  const goTo = (target: CheckInStep) => {
    const at = steps.indexOf(target);
    if (at < 0 || at > reached) return;
    setErrors({});
    setFailure(null);
    setIndex(at);
  };

  const next = () => {
    const found = stepErrors(step, answers, checkIn, signature, document);
    if (Object.keys(found).length) {
      setErrors(found);
      setFailure("Some answers need your attention.");
      showFirstError();
      return;
    }

    startTransition(async () => {
      const nextStep = steps[index + 1] ?? step;
      const result = await saveCheckInDraftAction(code, answers, signatureDirty.current ? signature : undefined, nextStep);
      if (!result.ok) {
        setFailure(result.message);
        return;
      }
      signatureDirty.current = false;
      setFailure(null);
      setErrors({});
      setIndex(index + 1);
      setReached((current) => Math.max(current, index + 1));
    });
  };

  const submit = () => {
    for (const [at, each] of steps.entries()) {
      const found = stepErrors(each, answers, checkIn, signature, document);
      if (Object.keys(found).length) {
        setIndex(at);
        setErrors(found);
        setFailure("Some answers need your attention.");
        if (at === index) showFirstError();
        return;
      }
    }

    startTransition(async () => {
      const result = await submitCheckInAction(code, answers, checkIn.form === "full" ? signature : null);
      if (!result.ok) {
        setFailure(result.message);
        scrollTop();
        return;
      }
      router.push(result.data.next);
      router.refresh();
    });
  };

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-5">
      <StepRail steps={steps} index={index} reached={reached} goTo={goTo} />

      {checkIn.screening === "review_required" ? (
        <div className="flex items-start gap-2.5 rounded-2xl bg-warn-soft px-4 py-3 text-[13.5px] leading-snug text-warn">
          <ShieldAlert className="mt-px size-4 shrink-0" aria-hidden />
          Our team needs to review your booking before arrival. You can still complete check-in.
        </div>
      ) : null}

      {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}

      <div key={step} className="animate-rise">
        {step === "details" ? <DetailsStep checkIn={checkIn} answers={answers} update={update} errors={errors} extras={extras} /> : null}
        {step === "agreement" ? <AgreementStep checkIn={checkIn} answers={answers} update={update} signature={signature} setSignature={setSignature} errors={errors} /> : null}
        {step === "document" ? <DocumentStep code={code} checkIn={checkIn} answers={answers} update={update} document={document} setDocument={setDocument} errors={errors} /> : null}
        {step === "protection" ? <ProtectionStep checkIn={checkIn} answers={answers} update={update} errors={errors} /> : null}
        {step === "review" ? <ReviewStep checkIn={checkIn} answers={answers} document={document} extras={extras} goTo={goTo} /> : null}
      </div>

      <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-between gap-3 border-t border-line bg-white/95 px-1 py-3 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:py-0 sm:backdrop-blur-none">
        {index > 0 ? (
          <Button variant="secondary" onClick={() => goTo(steps[index - 1] ?? step)} disabled={pending}>
            <ArrowLeft aria-hidden />
            Back
          </Button>
        ) : (
          <span />
        )}
        {last ? (
          <Button size="lg" onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
            Submit check-in
          </Button>
        ) : (
          <Button size="lg" onClick={next} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Continue
            {pending ? null : <ArrowRight aria-hidden />}
          </Button>
        )}
      </div>
    </div>
  );
}

function StepRail({ steps, index, reached, goTo }: { steps: CheckInStep[]; index: number; reached: number; goTo: (step: CheckInStep) => void }) {
  return (
    <nav aria-label="Check-in steps">
      <p className="mb-2 text-[13px] font-semibold text-stone sm:hidden">
        Step {index + 1} of {steps.length}: {STEP_TITLES[steps[index] ?? "details"]}
      </p>
      <ol className="flex gap-1.5 sm:gap-2">
        {steps.map((step, at) => {
          const done = at < index;
          const current = at === index;
          const reachable = at <= reached && !current;
          return (
            <li key={step} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => goTo(step)}
                disabled={!reachable}
                aria-current={current ? "step" : undefined}
                className={cn("group flex w-full flex-col gap-2 text-left", reachable ? "cursor-pointer" : "cursor-default")}
              >
                <span className={cn("h-1.5 w-full rounded-full transition-colors", done ? "bg-ink" : current ? "bg-brand" : "bg-line")} />
                <span className={cn("hidden truncate text-[13px] font-semibold sm:block", current ? "text-ink" : done ? "text-ink-soft group-hover:text-brand" : "text-mist")}>
                  {at + 1}. {STEP_TITLES[step]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
