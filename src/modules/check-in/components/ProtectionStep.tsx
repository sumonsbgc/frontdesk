"use client";

import { useState } from "react";
import { Dialog } from "radix-ui";
import { ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { cn, formatMoney } from "@/lib/utils";
import type { StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, ProtectionOption } from "../types";
import { FieldError, StepCard } from "./fields";

type ProtectionStepProps = {
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  update: (changes: Partial<CheckInAnswers>) => void;
  errors: StepErrors;
};

export function ProtectionStep({ checkIn, answers, update, errors }: ProtectionStepProps) {
  const [confirming, setConfirming] = useState<ProtectionOption | null>(null);
  const options = checkIn.protection.options;

  return (
    <StepCard title="Damage protection" description="Every stay needs damage protection. Choose the non-refundable damage waiver or a refundable security deposit.">
      <div role="radiogroup" aria-label="Damage protection" className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const selected = answers.protection === option.value;
          const Icon = option.value === "waiver" ? ShieldCheck : Wallet;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => (option.refundable && !selected ? setConfirming(option) : update({ protection: option.value }))}
              className={cn(
                "flex cursor-pointer flex-col gap-3 rounded-[28px] p-5 text-left transition-[box-shadow]",
                "outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                selected ? "bg-console shadow-key-pressed ring-2 ring-brand/70" : "key-surface shadow-key-sm hover:shadow-key",
              )}
            >
              <span className="flex items-start justify-between gap-3">
                <span className={cn("flex size-10 items-center justify-center rounded-full", selected ? "key-surface text-brand shadow-key-sm" : "neu-well text-ink")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold", option.refundable ? "neu-well text-done" : "neu-well text-console-label")}>
                  {option.refundable ? "Refundable" : "Non-refundable"}
                </span>
              </span>
              <span>
                <span className="block text-[16px] font-bold text-ink">{option.title}</span>
                <span className="mt-0.5 block text-[22px] font-bold tracking-[-0.01em] text-ink tabular-nums">{formatMoney(option.amount)}</span>
              </span>
              <span className="text-[13.5px] leading-snug text-console-label">
                {option.description ?? (option.refundable ? "Held for your stay and refunded after check-out if nothing is damaged." : "Covers accidental damage during your stay.")}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[13px] text-console-label">Your choice is added to your order after check-in.</p>
      <FieldError message={errors.protection} />

      <Dialog.Root open={confirming !== null} onOpenChange={(open) => (open ? null : setConfirming(null))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 animate-rise rounded-[28px] key-surface p-6 shadow-2xl focus-visible:outline-none">
            <Dialog.Title className="text-xl font-bold text-ink">Pay a {formatMoney(confirming?.amount ?? 0)} security deposit?</Dialog.Title>
            <Dialog.Description className="mt-2 text-[14.5px] leading-relaxed text-console-label">
              You pay the deposit now and get it back after check-out if there is no damage and no extra cleaning is needed.
            </Dialog.Description>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <Button variant="secondary">Keep the waiver</Button>
              </Dialog.Close>
              <Button
                onClick={() => {
                  if (confirming) update({ protection: confirming.value });
                  setConfirming(null);
                }}
              >
                Pay the deposit
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </StepCard>
  );
}
