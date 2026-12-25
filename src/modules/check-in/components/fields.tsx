"use client";

import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepCard({ title, description, children, className }: { title: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl border border-line bg-white p-5 sm:p-7", className)}>
      <h2 className="text-[19px] font-bold tracking-[-0.01em] text-ink sm:text-[22px]">{title}</h2>
      {description ? <div className="mt-1 text-[14px] leading-relaxed text-stone">{description}</div> : null}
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

type YesNoProps = {
  label: string;
  value: boolean | null | undefined;
  onChange: (value: boolean) => void;
  hint?: ReactNode;
  error?: string | null;
  disabled?: boolean;
  yesLabel?: string;
  noLabel?: string;
};

export function YesNo({ label, value, onChange, hint, error, disabled, yesLabel = "Yes", noLabel = "No" }: YesNoProps) {
  const id = useId();

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <legend className="text-[15px] font-semibold text-ink">{label}</legend>
      {hint ? (
        <div id={`${id}-hint`} className="text-[13px] leading-snug text-stone">
          {hint}
        </div>
      ) : null}
      <div role="radiogroup" className="mt-1 grid w-full max-w-[320px] grid-cols-2 gap-2">
        {[
          { option: true, text: yesLabel },
          { option: false, text: noLabel },
        ].map(({ option, text }) => {
          const selected = value === option;
          return (
            <button
              key={text}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option)}
              className={cn(
                "flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-[14px] font-semibold transition-colors",
                "outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                "disabled:cursor-default disabled:opacity-60",
                selected ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
                error && value == null ? "border-brand" : null,
              )}
            >
              {selected ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
              {text}
            </button>
          );
        })}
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
        "flex items-start gap-3 rounded-2xl px-1 py-1.5 text-[14.5px] leading-snug text-ink",
        disabled ? "cursor-default opacity-60" : "cursor-pointer",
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
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
          checked ? "border-ink bg-ink text-white" : invalid ? "border-brand bg-white" : "border-mist bg-white",
        )}
      >
        {checked ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
      </span>
      <span>{children}</span>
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
        className={cn(
          "h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink placeholder:text-mist",
          "transition-[border-color,box-shadow] outline-none focus:border-ink focus:shadow-[0_0_0_4px_rgb(23_23_37/0.06)]",
          "aria-invalid:border-brand disabled:bg-paper disabled:text-stone",
        )}
      />
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-stone">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
