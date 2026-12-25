"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, RentalAgreement } from "../types";
import { CheckRow, FieldError, Input, StepCard } from "./fields";
import { SignaturePad } from "./SignaturePad";

type AgreementStepProps = {
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  update: (changes: Partial<CheckInAnswers>) => void;
  signature: string | null;
  setSignature: (signature: string | null) => void;
  errors: StepErrors;
};

export function AgreementText({ agreement, expanded }: { agreement: RentalAgreement; expanded: boolean }) {
  return (
    <div className={cn("text-[13.5px] leading-relaxed text-ink-soft", expanded ? null : "max-h-[360px] overflow-y-auto pr-2")} tabIndex={expanded ? undefined : 0} aria-label={agreement.title}>
      <p>{agreement.intro}</p>
      <ol className="mt-4 flex flex-col gap-3">
        {agreement.sections.map((section) => (
          <li key={section.title}>
            <p>
              <strong className="font-semibold text-ink">
                {section.number}. {section.title}.
              </strong>{" "}
              {section.body}
            </p>
            {section.items.length ? (
              <ol className="mt-1.5 ml-5 list-[lower-roman] space-y-1">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : null}
          </li>
        ))}
      </ol>
      <h4 className="mt-5 font-semibold text-ink">{agreement.exhibit.title}</h4>
      <p className="mt-1">{agreement.exhibit.intro}</p>
      <ol className="mt-1.5 ml-5 list-[lower-roman] space-y-1">
        {agreement.exhibit.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </div>
  );
}

export function AgreementStep({ checkIn, answers, update, signature, setSignature, errors }: AgreementStepProps) {
  const [expanded, setExpanded] = useState(false);
  const accepted = answers.house_rules ?? {};
  const allAccepted = checkIn.house_rules.every((rule) => accepted[rule.key]);

  const setRule = (key: string, value: boolean) => update({ house_rules: { ...accepted, [key]: value } });
  const setAll = (value: boolean) =>
    update({ all_basic_rules: value, house_rules: Object.fromEntries(checkIn.house_rules.map((rule) => [rule.key, value])) });

  return (
    <div className="flex flex-col gap-5">
      <StepCard
        title="House rules"
        description="When you enter the home you agree to follow all building, platform, management and local rules. Tick each rule to show you have read it."
      >
        <CheckRow checked={Boolean(answers.all_basic_rules) && allAccepted} onChange={setAll} invalid={Boolean(errors.all_basic_rules)} strong>
          I have checked all the basic rules
        </CheckRow>
        <div className="flex flex-col gap-1 rounded-2xl bg-paper p-3 sm:p-4">
          {checkIn.house_rules.map((rule) => (
            <CheckRow key={rule.key} checked={Boolean(accepted[rule.key])} onChange={(value) => setRule(rule.key, value)} invalid={Boolean(errors.house_rules)}>
              {rule.label}
            </CheckRow>
          ))}
        </div>
        <FieldError message={errors.house_rules ?? errors.all_basic_rules} />

        <div>
          <h3 className="text-[14px] font-semibold text-ink">Also keep in mind</h3>
          <ul className="mt-2 ml-5 list-disc space-y-1 text-[14px] leading-snug text-stone">
            {checkIn.additional_rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </StepCard>

      {checkIn.agreement ? (
        <StepCard title={checkIn.agreement.title} description="Read the agreement, then sign below.">
          <div className="rounded-2xl border border-line p-4 sm:p-5">
            <AgreementText agreement={checkIn.agreement} expanded={expanded} />
          </div>
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            aria-expanded={expanded}
            className="-mt-2 inline-flex w-fit cursor-pointer items-center gap-1 text-[13.5px] font-semibold text-brand hover:text-brand-deep"
          >
            {expanded ? "Show less" : "Show the whole agreement"}
            <ChevronDown className={cn("size-4 transition-transform", expanded ? "rotate-180" : null)} aria-hidden />
          </button>
        </StepCard>
      ) : null}

      <StepCard title="Sign the agreement">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink">Your signature</span>
          <SignaturePad value={signature} onChange={setSignature} invalid={Boolean(errors.signature)} />
          <FieldError message={errors.signature} />
        </div>
        <Input label="Full name" autoComplete="name" value={answers.signed_name} onChange={(signed_name) => update({ signed_name })} error={errors.signed_name} maxLength={120} hint="Type your name as it appears on your ID." />
        <div className="flex flex-col gap-1">
          <CheckRow checked={Boolean(answers.all_rule_terms)} onChange={(all_rule_terms) => update({ all_rule_terms })} invalid={Boolean(errors.all_rule_terms)}>
            I agree to the house rules and terms above.
          </CheckRow>
          <CheckRow checked={Boolean(answers.usage_agreement)} onChange={(usage_agreement) => update({ usage_agreement })} invalid={Boolean(errors.usage_agreement)}>
            I agree to the Short Term Rental Usage Agreement.
          </CheckRow>
          <CheckRow checked={Boolean(answers.agreement_copy)} onChange={(agreement_copy) => update({ agreement_copy })}>
            Email me a copy of the signed agreement.
          </CheckRow>
          <FieldError message={errors.all_rule_terms ?? errors.usage_agreement} />
        </div>
      </StepCard>
    </div>
  );
}
