"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { cn } from "@/lib/utils";
import { ErrorCode } from "@/lib/api/errors/AppError";
import { runAction } from "@/lib/api/errors/runAction";
import { refreshCheckInDocumentAction, saveCheckInDraftAction, submitCheckInAction } from "../actions/check-in.actions";
import { extraItems } from "../extras";
import { useExtrasPreview } from "../hooks/useExtrasPreview";
import { documentErrors, stepErrors, type StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInExtras, CheckInStep, ProtectionImages } from "../types";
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

const AUTOSAVE_MS = 1200;
const RETRY_MS = 8000;
const STEP_ORDER: CheckInStep[] = ["details", "agreement", "document", "protection", "review"];

const NEEDS_ATTENTION = "Some answers need your attention.";
const SAVED: SaveNote = { saved: true, text: "Your progress is saved." };
const SAVE_FAILED: SaveNote = { saved: false, text: "Your latest changes aren't saved yet. We'll keep trying." };

type SaveNote = { saved: boolean; text: string };

type CheckInWizardProps = {
  code: string;
  checkIn: ApiCheckIn;
  extras: CheckInExtras;
  images: ProtectionImages;
};

function initialAnswers(checkIn: ApiCheckIn): CheckInAnswers {
  const answers = { ...checkIn.answers };
  if (!answers.protection && !checkIn.protection.covered && checkIn.protection.default) answers.protection = checkIn.protection.default;
  if (!answers.document_type && checkIn.document?.declared_type) answers.document_type = checkIn.document.declared_type;
  if (checkIn.purchased.early_check_in) answers.early_check_in = true;
  if (checkIn.purchased.late_check_out) answers.late_check_out = true;
  if (checkIn.requirements.pets_allowed === false) return { ...answers, has_pets: false, no_pets_confirmed: true, pets: [] };
  return answers;
}

function positionOf(step: CheckInStep, steps: CheckInStep[]): number {
  const order = STEP_ORDER.indexOf(step);
  const at = steps.findIndex((each) => STEP_ORDER.indexOf(each) >= order);
  return at < 0 ? Math.max(0, steps.length - 1) : at;
}

function openingStep(checkIn: ApiCheckIn): CheckInStep {
  const uploaded = checkIn.document !== null && checkIn.steps.includes("document");
  const pastDocument = STEP_ORDER.indexOf(checkIn.resume_step) > STEP_ORDER.indexOf("document");
  if (!uploaded || !pastDocument) return checkIn.resume_step;
  return Object.keys(documentErrors(initialAnswers(checkIn), checkIn.document)).length > 0 ? "document" : checkIn.resume_step;
}

export function CheckInWizard({ code, checkIn, extras, images }: CheckInWizardProps) {
  const router = useRouter();
  const steps = checkIn.steps;
  const [currentStep, setCurrentStep] = useState<CheckInStep>(() => openingStep(checkIn));
  const [reachedStep, setReachedStep] = useState<CheckInStep>(checkIn.resume_step);
  const index = positionOf(currentStep, steps);
  const reached = Math.max(index, positionOf(reachedStep, steps));
  const [answers, setAnswers] = useState<CheckInAnswers>(() => initialAnswers(checkIn));
  const [signature, setSignatureState] = useState<string | null>(checkIn.signature);
  const [document, setDocument] = useState<CheckInDocument | null>(checkIn.document);
  const [errors, setErrors] = useState<StepErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const signatureDirty = useRef(false);
  const latestSignature = useRef(signature);
  const savedAnswers = useRef(answers);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const submitted = useRef(false);
  const [retry, setRetry] = useState(0);
  const [saveNote, setSaveNote] = useState<SaveNote | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const step = steps[index] ?? "details";
  const last = index === steps.length - 1;
  const items = step === "review" && checkIn.form === "full" ? extraItems(answers, extras, checkIn) : [];
  const preview = useExtrasPreview(code, items);
  const pricing = preview.status === "loading";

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
    latestSignature.current = value;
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

  const inOrder = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const run = saveQueue.current.then(task);
    saveQueue.current = run.catch(() => undefined);
    return run;
  }, []);

  useEffect(() => {
    if (submitted.current || pending || (savedAnswers.current === answers && !signatureDirty.current)) return;
    let sent = false;

    const save = () => {
      if (sent) return;
      sent = true;
      const sentSignature = signatureDirty.current ? signature : undefined;
      void inOrder(async () => {
        const result = await runAction(() => saveCheckInDraftAction(code, answers, sentSignature, steps[reached] ?? "details"));
        if (result.ok) {
          savedAnswers.current = answers;
          if (sentSignature !== undefined && latestSignature.current === sentSignature) signatureDirty.current = false;
          setSaveNote(SAVED);
          return;
        }
        if (result.code === ErrorCode.CONFLICT) {
          router.refresh();
          return;
        }
        if (result.code === ErrorCode.VALIDATION_FAILED) {
          setSaveNote({ saved: false, text: `Your latest changes aren't saved yet. ${result.message}` });
          return;
        }
        setSaveNote(SAVE_FAILED);
        window.setTimeout(() => setRetry((count) => count + 1), RETRY_MS);
      });
    };
    const saveWhenHidden = () => {
      if (window.document.visibilityState === "hidden") save();
    };

    const timer = window.setTimeout(save, AUTOSAVE_MS);
    window.document.addEventListener("visibilitychange", saveWhenHidden);
    return () => {
      window.clearTimeout(timer);
      window.document.removeEventListener("visibilitychange", saveWhenHidden);
    };
  }, [answers, code, inOrder, pending, reached, retry, router, signature, steps]);

  const goTo = (target: CheckInStep) => {
    const at = steps.indexOf(target);
    if (at < 0 || at > reached) return;
    setErrors({});
    setFailure(null);
    setCurrentStep(target);
  };

  const next = () => {
    const found = stepErrors(step, answers, checkIn, signature, document);
    if (Object.keys(found).length) {
      setErrors(found);
      setFailure(NEEDS_ATTENTION);
      showFirstError();
      return;
    }

    startTransition(async () => {
      const nextStep = steps[Math.max(reached, index + 1)] ?? step;
      const result = await inOrder(() =>
        runAction(() => saveCheckInDraftAction(code, answers, signatureDirty.current ? signature : undefined, nextStep)),
      );
      if (!result.ok) {
        setFailure(result.message);
        scrollTop();
        if (result.code === ErrorCode.CONFLICT) router.refresh();
        return;
      }
      signatureDirty.current = false;
      savedAnswers.current = answers;
      setSaveNote(SAVED);
      setFailure(null);
      setErrors({});
      setCurrentStep(steps[index + 1] ?? step);
      setReachedStep(nextStep);
    });
  };

  const showProblem = (latestDocument: CheckInDocument | null, message = NEEDS_ATTENTION): boolean => {
    for (const each of steps) {
      const found = stepErrors(each, answers, checkIn, signature, latestDocument);
      if (Object.keys(found).length === 0) continue;
      setCurrentStep(each);
      setErrors(found);
      setFailure(message);
      if (each === step) showFirstError();
      return true;
    }
    return false;
  };

  const submit = () => {
    if (submitted.current || showProblem(document)) return;

    startTransition(async () => {
      const result = await inOrder(() => runAction(() => submitCheckInAction(code, answers, checkIn.form === "full" ? signature : null)));
      if (result.ok) {
        submitted.current = true;
        router.push(result.data.next);
        router.refresh();
        return;
      }

      setFailure(result.message);
      scrollTop();
      if (result.code === ErrorCode.CONFLICT) router.refresh();
      if (result.code !== ErrorCode.VALIDATION_FAILED) return;

      router.refresh();
      if (checkIn.form === "short") return;
      const latest = await runAction(() => refreshCheckInDocumentAction(code));
      if (!latest.ok) return;
      setDocument(latest.data);
      showProblem(latest.data, result.message);
    });
  };

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-4">
      <StepRail steps={steps} index={index} reached={reached} goTo={goTo} />

      {checkIn.screening === "review_required" ? (
        <div className="flex items-start gap-2.5 rounded-2xl neu-well px-3.5 py-3 text-[13px] leading-snug text-warn">
          <ShieldAlert className="mt-px size-4 shrink-0" aria-hidden />
          Our team needs to review your booking before arrival. You can still complete check-in.
        </div>
      ) : null}

      {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}

      <div key={step} className="animate-rise">
        {step === "details" ? <DetailsStep checkIn={checkIn} answers={answers} update={update} errors={errors} extras={extras} /> : null}
        {step === "agreement" ? <AgreementStep checkIn={checkIn} answers={answers} update={update} signature={signature} setSignature={setSignature} errors={errors} /> : null}
        {step === "document" ? <DocumentStep code={code} checkIn={checkIn} answers={answers} update={update} document={document} setDocument={setDocument} errors={errors} /> : null}
        {step === "protection" ? <ProtectionStep checkIn={checkIn} images={images} answers={answers} update={update} errors={errors} /> : null}
        {step === "review" ? <ReviewStep checkIn={checkIn} answers={answers} document={document} items={items} preview={preview} goTo={goTo} /> : null}
      </div>

      {saveNote ? (
        <p role="status" className={cn("text-[13px]", saveNote.saved ? "text-console-label" : "text-brand-deep")}>
          {saveNote.text}
        </p>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-2.5 border-t border-white/70 bg-console/90 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:justify-between sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
        {index > 0 ? (
          <Button variant="secondary" size="lg" className="size-12 px-0 sm:w-auto sm:px-7" onClick={() => goTo(steps[index - 1] ?? step)} disabled={pending} aria-label="Back">
            <ArrowLeft aria-hidden />
            <span className="hidden sm:inline">Back</span>
          </Button>
        ) : (
          <span className="hidden sm:block" />
        )}
        {last ? (
          <Button size="lg" className="flex-1 sm:flex-none" onClick={submit} disabled={pending || pricing}>
            {pending || pricing ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
            Submit check-in
          </Button>
        ) : (
          <Button size="lg" className="flex-1 sm:flex-none" onClick={next} disabled={pending}>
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
  const inset = `${50 / steps.length}%`;
  const progress = steps.length > 1 ? index / (steps.length - 1) : 1;

  return (
    <nav aria-label="Check-in steps" className="rounded-[24px] neu-card px-2 py-4 sm:px-4 sm:py-5">
      <p className="mb-3.5 flex items-baseline justify-between gap-3 px-3 sm:hidden">
        <span className="text-[15px] font-bold text-ink">{STEP_TITLES[steps[index] ?? "details"]}</span>
        <span className="shrink-0 text-[13px] text-console-label tabular-nums">
          {index + 1} of {steps.length}
        </span>
      </p>
      <div className="relative">
        <span aria-hidden className="absolute top-[15px] h-2.5 overflow-hidden rounded-full neu-well" style={{ left: inset, right: inset }}>
          <span
            className="block h-full w-full origin-left rounded-full bg-linear-to-r from-brand/60 to-brand transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
        <ol className="relative flex">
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
                  aria-label={`${STEP_TITLES[step]}${done ? ", done" : ""}`}
                  aria-current={current ? "step" : undefined}
                  className={cn("group flex w-full flex-col items-center gap-2 rounded-2xl", reachable ? "cursor-pointer" : "cursor-default")}
                >
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full text-[14px] font-bold tabular-nums transition-[box-shadow,background-color,color] duration-300",
                      current ? "bg-brand text-white shadow-capsule" : "key-surface shadow-key-sm",
                      !current && (done ? "text-brand" : "text-mist"),
                      reachable && "group-hover:shadow-key group-active:shadow-key-pressed",
                    )}
                  >
                    {done ? <Check className="size-[18px]" strokeWidth={3} aria-hidden /> : at + 1}
                  </span>
                  <span className={cn("hidden px-1 text-center text-[12.5px] leading-tight sm:block", current ? "font-bold text-ink" : "font-medium text-console-label")}>
                    {STEP_TITLES[step]}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
