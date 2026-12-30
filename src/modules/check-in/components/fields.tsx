"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Popover, Select as SelectMenu } from "radix-ui";
import { Check, ChevronDown, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hover = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };

  const leave = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    timer.current = setTimeout(() => setOpen(false), 140);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`More about: ${label}`}
          onPointerEnter={hover}
          onPointerLeave={leave}
          className={cn(
            "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
            "outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            open ? "text-ink" : "text-console-label hover:text-ink",
          )}
        >
          <Info className="size-[15px]" strokeWidth={2.5} aria-hidden />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={10}
          collisionPadding={16}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={hover}
          onPointerLeave={leave}
          className="z-50 w-[min(340px,calc(100vw-2rem))] animate-rise rounded-2xl bg-white px-5 py-4 text-[14.5px] leading-relaxed font-medium text-ink shadow-[0_18px_48px_rgb(20_20_40/0.2),0_2px_6px_rgb(20_20_40/0.08)] ring-1 ring-black/5 focus-visible:outline-none"
        >
          {children}
          <Popover.Arrow className="fill-white drop-shadow-[0_1px_1px_rgb(20_20_40/0.08)]" width={16} height={8} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export const SURFACE = "rounded-[24px] neu-card";

const FIELD =
  "h-12 w-full rounded-2xl neu-well px-4 text-base text-ink placeholder:text-mist outline-hidden focus:outline-2 focus:outline-ink/40 focus:outline-solid aria-invalid:outline-2 aria-invalid:outline-brand aria-invalid:outline-solid disabled:text-console-label disabled:opacity-70";

type StepCardProps = { title: string; description?: ReactNode; children: ReactNode; className?: string };

export function StepCard({ title, description, children, className }: StepCardProps) {
  return (
    <section className={cn(SURFACE, "p-4 sm:p-6", className)}>
      <h2 className="font-display text-[18px] leading-tight font-bold tracking-[-0.01em] text-ink sm:text-[20px]">{title}</h2>
      {description ? <div className="mt-1 text-[13.5px] leading-relaxed text-console-label">{description}</div> : null}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" data-field-error className="scroll-mt-28 text-[13px] font-medium text-brand">
      {message}
    </p>
  );
}

type ChoiceCardProps = {
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
};

export function RadioMark({ selected, large }: { selected: boolean; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full transition-colors",
        large ? "size-7" : "size-5",
        selected ? "bg-ink text-white" : "neu-well",
      )}
    >
      {selected ? <Check className={large ? "size-4" : "size-3"} strokeWidth={3.5} /> : null}
    </span>
  );
}

export function ChoiceCard({ selected, onSelect, disabled, invalid, className, children }: ChoiceCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex cursor-pointer gap-3 rounded-2xl p-3.5 text-left transition-shadow duration-200",
        "outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "disabled:cursor-default disabled:opacity-60",
        selected
          ? "neu-well"
          : cn("key-surface shadow-key-sm hover:shadow-key", invalid && "ring-[1.5px] ring-brand/60"),
        className,
      )}
    >
      <RadioMark selected={selected} />
      {children}
    </button>
  );
}

export type Choice = { title: string; detail?: ReactNode; badge?: string };

type YesNoProps = {
  label: string;
  value: boolean | null | undefined;
  onChange: (value: boolean) => void;
  hint?: ReactNode;
  error?: string | null;
  disabled?: boolean;
  yes?: Choice;
  no?: Choice;
};

const YES: Choice = { title: "Yes" };
const NO: Choice = { title: "No" };

export function YesNo({ label, value, onChange, hint, error, disabled, yes = YES, no = NO }: YesNoProps) {
  const id = useId();
  const roomy = Boolean(yes.detail || no.detail || yes.badge || no.badge);

  return (
    <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2.5 flex items-center gap-2 text-[15px] font-semibold text-ink">
        {label}
        {hint ? <InfoTip label={label}>{hint}</InfoTip> : null}
      </legend>
      <div role="radiogroup" aria-label={label} className={cn("grid w-full gap-2.5", roomy ? "sm:grid-cols-2" : "max-w-[360px] grid-cols-2")}>
        {[
          { option: true, choice: yes },
          { option: false, choice: no },
        ].map(({ option, choice }) => (
          <ChoiceCard key={choice.title} selected={value === option} onSelect={() => onChange(option)} disabled={disabled} invalid={Boolean(error) && value == null} className={roomy ? "items-start" : "items-center"}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-baseline justify-between gap-2 text-[14.5px] font-semibold text-ink">
                {choice.title}
                {choice.badge ? <span className="tabular-nums">{choice.badge}</span> : null}
              </span>
              {choice.detail ? <span className="text-[13px] leading-snug text-console-label">{choice.detail}</span> : null}
            </span>
          </ChoiceCard>
        ))}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </fieldset>
  );
}

type CheckRowProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  strong?: boolean;
};

export function CheckRow({ checked, onChange, children, disabled, invalid, strong }: CheckRowProps) {
  return (
    <label
      className={cn(
        "flex items-start gap-3 rounded-xl px-1.5 py-2.5 text-[14px] leading-snug text-ink transition-colors",
        disabled ? cn("cursor-default", !checked && "opacity-60") : "cursor-pointer",
        !checked && "hover:bg-white/50",
        strong ? "font-semibold" : null,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={invalid && !checked ? true : undefined}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "mt-px flex size-5 shrink-0 items-center justify-center rounded-md transition-colors",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
          checked ? "bg-ink text-white" : cn("neu-well", invalid && "outline-2 outline-brand"),
        )}
      >
        {checked ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

type InputProps = {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  error?: string | null;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  hint?: string;
};

export function Input({ label, value, onChange, error, type = "text", autoComplete, placeholder, maxLength, disabled, hint }: InputProps) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={FIELD}
      />
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-console-label">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  placeholder: string;
  options: { value: string; label: string }[];
  error?: string | null;
  invalid?: boolean;
  disabled?: boolean;
};

export function Select({ label, value, onChange, placeholder, options, error, invalid, disabled }: SelectProps) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <SelectMenu.Root value={value ?? ""} onValueChange={(next) => onChange(next || null)} disabled={disabled}>
        <SelectMenu.Trigger
          id={id}
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(FIELD, "group flex cursor-pointer items-center justify-between gap-3 text-left disabled:cursor-default data-placeholder:text-console-label")}
        >
          <span className="min-w-0 truncate">
            <SelectMenu.Value placeholder={placeholder} />
          </span>
          <ChevronDown className="size-4 shrink-0 text-console-label transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" aria-hidden />
        </SelectMenu.Trigger>
        <SelectMenu.Portal>
          <SelectMenu.Content
            position="popper"
            sideOffset={8}
            collisionPadding={12}
            className="z-50 max-h-[min(320px,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) overflow-hidden rounded-[20px] key-surface shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7),0_18px_40px_-8px_rgb(126_129_156/0.6)]"
          >
            <SelectMenu.Viewport className="p-2">
              {options.map((option) => (
                <SelectMenu.Item
                  key={option.value}
                  value={option.value}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[14px] px-3.5 text-[15px] text-ink outline-hidden select-none data-highlighted:bg-white/80 data-highlighted:shadow-key-sm data-[state=checked]:font-semibold"
                >
                  <SelectMenu.ItemText>{option.label}</SelectMenu.ItemText>
                  <SelectMenu.ItemIndicator>
                    <Check className="size-4 text-brand" strokeWidth={3} aria-hidden />
                  </SelectMenu.ItemIndicator>
                </SelectMenu.Item>
              ))}
            </SelectMenu.Viewport>
          </SelectMenu.Content>
        </SelectMenu.Portal>
      </SelectMenu.Root>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
