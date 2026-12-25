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
          "h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink placeholder:text-mist",
          "transition-[border-color,box-shadow] outline-none focus:border-ink focus:shadow-[0_0_0_4px_rgb(23_23_37/0.06)]",
          "aria-invalid:border-brand aria-invalid:focus:shadow-[0_0_0_4px_rgb(238_39_81/0.12)]",
          className,
        )}
        {...input}
      />
      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="text-[13px] font-medium text-brand">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-[13px] text-stone">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
