"use client";

import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Neumorphic design system — shared primitives.
 *
 * All inputs/buttons/cards share the same dual-shadow look:
 *   • outer (resting): soft raised surface
 *   • inset (pressed / focus): pushed-in well
 *
 * Backgrounds sit on the `--layout` page color so shadows blend naturally.
 */

const SURFACE =
  "bg-[--layout] text-foreground";

const RAISED =
  "shadow-[8px_8px_20px_rgba(163,177,198,0.35),-8px_-8px_20px_rgba(255,255,255,0.9)]";

const RAISED_HOVER =
  "hover:shadow-[10px_10px_24px_rgba(163,177,198,0.45),-10px_-10px_24px_rgba(255,255,255,1)]";

const INSET =
  "shadow-[inset_6px_6px_14px_rgba(163,177,198,0.35),inset_-6px_-6px_14px_rgba(255,255,255,0.9)]";

/* ── Card ────────────────────────────────────────────────── */

export const NeuCard = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(SURFACE, RAISED, "rounded-3xl p-6", className)}
      {...props}
    />
  ),
);
NeuCard.displayName = "NeuCard";

/* ── Inset panel ─────────────────────────────────────────── */

export const NeuInset = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(SURFACE, INSET, "rounded-3xl p-6", className)}
      {...props}
    />
  ),
);
NeuInset.displayName = "NeuInset";

/* ── Button ──────────────────────────────────────────────── */

type ButtonVariant = "default" | "primary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type NeuButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const buttonSize: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

export const NeuButton = forwardRef<HTMLButtonElement, NeuButtonProps>(
  ({ className, variant = "default", size = "md", disabled, ...props }, ref) => {
    const palette =
      variant === "primary"
        ? "bg-brand text-white hover:bg-brand-dark"
        : variant === "ghost"
          ? "bg-transparent text-foreground hover:bg-white/40"
          : `${SURFACE} hover:text-brand`;

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-200",
          palette,
          variant === "ghost" ? "" : `${RAISED} ${RAISED_HOVER}`,
          "active:" + INSET.replace("shadow-", "shadow-"),
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-[8px_8px_20px_rgba(163,177,198,0.35),-8px_-8px_20px_rgba(255,255,255,0.9)]",
          buttonSize[size],
          className,
        )}
        {...props}
      />
    );
  },
);
NeuButton.displayName = "NeuButton";

/* ── Input ───────────────────────────────────────────────── */

export const NeuInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        SURFACE,
        INSET,
        "w-full h-12 px-5 rounded-2xl text-sm placeholder:text-gray-400 outline-none transition-shadow focus:shadow-[inset_4px_4px_8px_rgba(163,177,198,0.45),inset_-4px_-4px_8px_rgba(255,255,255,1)]",
        className,
      )}
      {...props}
    />
  ),
);
NeuInput.displayName = "NeuInput";

/* ── Textarea ────────────────────────────────────────────── */

export const NeuTextarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        SURFACE,
        INSET,
        "w-full min-h-[120px] p-5 rounded-2xl text-sm placeholder:text-gray-400 outline-none resize-y",
        className,
      )}
      {...props}
    />
  ),
);
NeuTextarea.displayName = "NeuTextarea";

/* ── Select ──────────────────────────────────────────────── */

export const NeuSelect = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        SURFACE,
        INSET,
        "w-full h-12 px-5 rounded-2xl text-sm outline-none cursor-pointer",
        className,
      )}
      {...props}
    />
  ),
);
NeuSelect.displayName = "NeuSelect";

/* ── Field label wrapper ─────────────────────────────────── */

type FieldProps = {
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
};

export const NeuField = ({ label, error, hint, children, className }: FieldProps) => (
  <label className={cn("block space-y-2", className)}>
    {label && (
      <span className="text-sm font-medium text-foreground/80 pl-1">{label}</span>
    )}
    {children}
    {error ? (
      <span className="block text-xs text-brand pl-1">{error}</span>
    ) : hint ? (
      <span className="block text-xs text-gray-400 pl-1">{hint}</span>
    ) : null}
  </label>
);

/* ── Page header ─────────────────────────────────────────── */

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  className?: string;
};

export const NeuPageHeader = ({ title, subtitle, className }: PageHeaderProps) => (
  <header className={cn("mb-8", className)}>
    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{title}</h1>
    {subtitle && <p className="mt-2 text-sm text-gray-500">{subtitle}</p>}
  </header>
);
