"use client";

import type { StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, ProtectionImages } from "../types";
import { FieldError, StepCard } from "./fields";
import { ProtectionOptions } from "./ProtectionOptions";

type ProtectionStepProps = {
  checkIn: ApiCheckIn;
  images: ProtectionImages;
  answers: CheckInAnswers;
  update: (changes: Partial<CheckInAnswers>) => void;
  errors: StepErrors;
};

export function ProtectionStep({ checkIn, images, answers, update, errors }: ProtectionStepProps) {
  return (
    <StepCard title="Damage protection" description="Every stay needs damage protection. Choose one.">
      <ProtectionOptions
        options={checkIn.protection.options}
        images={images}
        chosen={answers.protection}
        onChoose={(protection) => update({ protection })}
        invalid={Boolean(errors.protection)}
      />
      <p className="text-[13px] text-console-label">You pay for the waiver, or add a card for the deposit, after you submit the form.</p>
      <FieldError message={errors.protection} />
    </StepCard>
  );
}
