"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { CreditCard, Lock } from "lucide-react";
import { Spinner } from "@/modules/shared/components/Spinner";

/* ── Schema ──────────────────────────────────────────────── */

const paymentSchema = z.object({
  cardholderName: z.string().min(1, "Cardholder name is required"),
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(
      z
        .string()
        .min(13, "Enter a valid card number")
        .max(16, "Enter a valid card number"),
    ),
  expirationDate: z
    .string()
    .regex(/^\d{2}\/\d{2}$/, "Enter expiration as MM/YY")
    .refine((v) => {
      const month = parseInt(v.split("/")[0], 10);
      return month >= 1 && month <= 12;
    }, "Invalid month"),
  cvc: z
    .string()
    .min(3, "CVC must be 3–4 digits")
    .max(4, "CVC must be 3–4 digits")
    .regex(/^\d+$/, "CVC must be numeric"),
});

export type PaymentFormData = z.infer<typeof paymentSchema>;

type Props = {
  onSubmit: (data: {
    cardholderName: string;
    cardNumber: string;
    expirationDate: string;
    cvc: string;
  }) => Promise<void>;
  isDisabled?: boolean;
};

/* ── Formatting helpers ──────────────────────────────────── */

const formatCardNumber = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
};

const formatExpiration = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

/* ── Component ───────────────────────────────────────────── */

export const PaymentForm = ({ onSubmit, isDisabled = false }: Props) => {
  const form = useForm({
    defaultValues: {
      cardholderName: "",
      cardNumber: "",
      expirationDate: "",
      cvc: "",
    },
    onSubmit: async ({ value }) => {
      // Strip spaces from card number before submitting
      await onSubmit({
        ...value,
        cardNumber: value.cardNumber.replace(/\s/g, ""),
      });
    },
    validators: {
      onSubmit: paymentSchema,
    },
  });

  const inputBase =
    "w-full px-4 py-3.5 rounded-xl border text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="flex items-center gap-2 mb-1">
        <CreditCard className="w-5 h-5 text-gray-400" />
        <h3 className="text-base font-bold text-gray-900">Payment Details</h3>
      </div>

      {/* Cardholder Name */}
      <form.Field
        name="cardholderName"
        validators={{ onBlur: z.string().min(1, "Cardholder name is required") }}
      >
        {(field) => (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Cardholder Name
            </label>
            <input
              type="text"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="John Doe"
              disabled={isDisabled || form.state.isSubmitting}
              className={`${inputBase} ${
                field.state.meta.errors.length > 0
                  ? "border-red-300 focus:border-red-500 bg-red-50/30"
                  : "border-gray-200 focus:border-brand bg-white"
              }`}
            />
            {field.state.meta.isTouched &&
              field.state.meta.errors.length > 0 && (
                <p className="text-xs text-red-500 mt-1">
                  {field.state.meta.errors[0]?.message}
                </p>
              )}
          </div>
        )}
      </form.Field>

      {/* Card Number */}
      <form.Field
        name="cardNumber"
        validators={{
          onBlur: z
            .string()
            .transform((v) => v.replace(/\s/g, ""))
            .pipe(z.string().min(13, "Enter a valid card number")),
        }}
      >
        {(field) => (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Card Number
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) =>
                field.handleChange(formatCardNumber(e.target.value))
              }
              placeholder="1234 5678 9012 3456"
              disabled={isDisabled || form.state.isSubmitting}
              className={`${inputBase} tracking-widest ${
                field.state.meta.errors.length > 0
                  ? "border-red-300 focus:border-red-500 bg-red-50/30"
                  : "border-gray-200 focus:border-brand bg-white"
              }`}
            />
            {field.state.meta.isTouched &&
              field.state.meta.errors.length > 0 && (
                <p className="text-xs text-red-500 mt-1">
                  {field.state.meta.errors[0]?.message}
                </p>
              )}
          </div>
        )}
      </form.Field>

      {/* Expiry + CVC row */}
      <div className="grid grid-cols-2 gap-4">
        <form.Field
          name="expirationDate"
          validators={{
            onBlur: z
              .string()
              .regex(/^\d{2}\/\d{2}$/, "Enter MM/YY")
              .refine((v) => {
                const month = parseInt(v.split("/")[0], 10);
                return month >= 1 && month <= 12;
              }, "Invalid month"),
          }}
        >
          {(field) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Expiration
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) =>
                  field.handleChange(formatExpiration(e.target.value))
                }
                placeholder="MM/YY"
                disabled={isDisabled || form.state.isSubmitting}
                className={`${inputBase} ${
                  field.state.meta.errors.length > 0
                    ? "border-red-300 focus:border-red-500 bg-red-50/30"
                    : "border-gray-200 focus:border-brand bg-white"
                }`}
              />
              {field.state.meta.isTouched &&
                field.state.meta.errors.length > 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    {field.state.meta.errors[0]?.message}
                  </p>
                )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="cvc"
          validators={{
            onBlur: z
              .string()
              .regex(/^\d{3,4}$/, "CVC must be 3–4 digits"),
          }}
        >
          {(field) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                CVC
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) =>
                  field.handleChange(
                    e.target.value.replace(/\D/g, "").slice(0, 4),
                  )
                }
                placeholder="123"
                disabled={isDisabled || form.state.isSubmitting}
                className={`${inputBase} ${
                  field.state.meta.errors.length > 0
                    ? "border-red-300 focus:border-red-500 bg-red-50/30"
                    : "border-gray-200 focus:border-brand bg-white"
                }`}
              />
              {field.state.meta.isTouched &&
                field.state.meta.errors.length > 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    {field.state.meta.errors[0]?.message}
                  </p>
                )}
            </div>
          )}
        </form.Field>
      </div>

      {/* Submit */}
      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(isSubmitting) => (
          <button
            type="submit"
            disabled={isDisabled || isSubmitting}
            className="w-full btn-brand flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Spinner color="white" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Pay Now</span>
              </>
            )}
          </button>
        )}
      </form.Subscribe>

      <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
        <Lock className="w-3 h-3" />
        Secured with 256-bit SSL encryption
      </p>
    </form>
  );
};
