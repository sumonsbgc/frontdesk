import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string | null;
  hint?: string;
};

export function TextField({ label, error, hint, id, className, ...input }: TextFieldProps) {
  const fieldId = id ?? input.name;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-12 w-full rounded-2xl neu-well px-4 text-base text-ink placeholder:text-mist",
          "transition-[box-shadow] outline-none focus:ring-2 focus:ring-brand/40",
          "aria-invalid:ring-2 aria-invalid:ring-brand",
          className,
        )}
        {...input}
      />
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="text-[13px] font-medium text-brand">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-[13px] text-console-label">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
