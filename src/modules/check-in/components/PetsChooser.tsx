"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PetRow } from "../types";
import { Select } from "./fields";

export const NEW_PET: PetRow = { type: null };

const STEP_BUTTON =
  "flex size-10 cursor-pointer items-center justify-center rounded-full key-surface text-ink shadow-key-sm active:shadow-key-pressed disabled:cursor-default disabled:opacity-40 disabled:shadow-none";

type PetsChooserProps = {
  pets: PetRow[];
  min: number;
  max: number;
  types: string[];
  showMissing: boolean;
  disabled: boolean;
  onChange: (pets: PetRow[]) => void;
};

export function PetsChooser({ pets, min, max, types, showMissing, disabled, onChange }: PetsChooserProps) {
  const options = types.map((type) => ({ value: type, label: type }));

  return (
    <div className="flex flex-col gap-4 rounded-[24px] key-surface p-4 shadow-key-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[14.5px] font-semibold text-ink">How many pets?</span>
          <span className="text-[13px] text-console-label">Up to {max}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full neu-well p-1">
          <button type="button" aria-label="One pet fewer" disabled={disabled || pets.length <= min} onClick={() => onChange(pets.slice(0, -1))} className={STEP_BUTTON}>
            <Minus className="size-4" aria-hidden />
          </button>
          <span aria-live="polite" className="w-8 text-center text-[18px] font-bold text-ink tabular-nums">
            {pets.length}
          </span>
          <button type="button" aria-label="One more pet" disabled={disabled || pets.length >= max} onClick={() => onChange([...pets, NEW_PET])} className={STEP_BUTTON}>
            <Plus className="size-4" aria-hidden />
          </button>
        </span>
      </div>
      <div className={cn("grid gap-3.5", pets.length > 1 && "md:grid-cols-2")}>
        {pets.map((pet, index) => (
          <Select
            key={index}
            label={pets.length > 1 ? `What is pet ${index + 1}?` : "What is your pet?"}
            value={pet.type}
            onChange={(type) => onChange(pets.map((row, at) => (at === index ? { type } : row)))}
            placeholder="Choose a pet type"
            options={options}
            error={showMissing && !pet.type ? "Choose a pet type." : null}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}
