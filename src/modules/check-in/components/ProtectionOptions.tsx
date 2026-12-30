"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Button } from "@/components/frontdesk/Button";
import { cn, formatMoney } from "@/lib/utils";
import type { ProtectionChoice, ProtectionImages, ProtectionOption } from "../types";
import { RadioMark } from "./fields";

type OfferProps = { option: ProtectionOption; image: string | undefined };

function WaiverOffer({ option, image }: OfferProps) {
  return (
    <span className="flex min-w-0 flex-1 flex-col items-center text-center">
      {image ? (
        <span className="mb-4 flex size-40 items-center justify-center rounded-full neu-well">
          <span className="flex size-32 items-center justify-center rounded-full key-surface shadow-key-sm">
            <Image src={image} alt="" width={96} height={96} loading="eager" className="size-24 object-contain" />
          </span>
        </span>
      ) : null}
      <span className="font-display text-[20px] leading-tight font-bold tracking-[-0.01em] text-ink">{option.title}</span>
      <span className="mt-1.5 text-[13.5px] leading-snug text-console-label">{option.description ?? "Non-refundable damage protection."}</span>
      <span className="mt-4 rounded-full neu-well px-7 py-2.5 text-[22px] leading-none font-bold text-ink tabular-nums">{formatMoney(option.amount)}</span>
    </span>
  );
}

function DepositOffer({ option, image }: OfferProps) {
  return (
    <>
      {image ? (
        <Image src={image} alt="" width={24} height={24} className="size-6 shrink-0 object-contain" />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14px] text-ink">{option.title}</span>
        <span className="text-[12.5px] leading-snug text-console-label">Refundable hold on your card</span>
      </span>
      <span className="text-[14px] text-ink tabular-nums">{formatMoney(option.amount)}</span>
    </>
  );
}

type ProtectionOptionsProps = {
  options: ProtectionOption[];
  images: ProtectionImages;
  chosen: ProtectionChoice | null | undefined;
  onChoose: (choice: ProtectionChoice) => void;
  invalid?: boolean;
  disabled?: boolean;
};

export function ProtectionOptions({ options: offered, images, chosen, onChoose, invalid = false, disabled = false }: ProtectionOptionsProps) {
  const [confirming, setConfirming] = useState<ProtectionOption | null>(null);
  const options = [...offered].sort((a, b) => Number(a.refundable) - Number(b.refundable));

  return (
    <>
      <div role="radiogroup" aria-label="Damage protection" className="flex flex-col gap-4">
        {options.map((option) => {
          const selected = chosen === option.value;
          const Offer = option.refundable ? DepositOffer : WaiverOffer;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => (option.refundable && !selected ? setConfirming(option) : onChoose(option.value))}
              className={cn(
                "relative flex w-full cursor-pointer items-center gap-3 px-4 text-left transition-shadow duration-200",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                option.refundable ? "rounded-2xl py-2" : "rounded-[28px] key-surface pt-7 pb-6 shadow-key",
                invalid && !selected && "ring-[1.5px] ring-brand/60",
              )}
            >
              <Offer option={option} image={images[option.value]} />
              <span className={option.refundable ? undefined : "absolute top-4 right-4"}>
                <RadioMark selected={selected} large={!option.refundable} />
              </span>
            </button>
          );
        })}
      </div>
      <Dialog.Root open={confirming !== null} onOpenChange={(open) => (open ? null : setConfirming(null))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-1.5rem)] max-w-[560px] overflow-y-auto -translate-x-1/2 -translate-y-1/2 animate-rise rounded-[28px] key-surface p-6 shadow-2xl sm:p-9 focus-visible:outline-none">
            <Dialog.Title className="font-display text-[24px] leading-tight font-bold tracking-[-0.01em] text-ink sm:text-[28px]">Hold a {formatMoney(confirming?.amount ?? 0)} security deposit?</Dialog.Title>
            <Dialog.Description className="mt-4 text-[17px] leading-relaxed text-ink-soft">
              We hold this amount on your card and release it after check-out if there is no damage and no extra cleaning is needed. No money is taken now.
            </Dialog.Description>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
              <Dialog.Close asChild>
                <Button size="lg" className="h-14 text-[16px] sm:flex-1">Keep the waiver</Button>
              </Dialog.Close>
              <Button
                variant="secondary"
                size="lg"
                className="h-14 text-[16px] sm:flex-1"
                onClick={() => {
                  if (confirming) onChoose(confirming.value);
                  setConfirming(null);
                }}
              >
                Choose the deposit
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
