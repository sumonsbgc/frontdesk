"use client";

import { useActionState } from "react";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  NeuButton,
  NeuCard,
  NeuField,
  NeuInput,
  NeuPageHeader,
} from "@/components/ui/neumorphic";
import { verifyCardHolder } from "./services/verifyCardHolder";

type Props = { confirmationCode: string };

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

const initial: SubmitState = { success: false };

export const VerifyCardHolderSection = ({ confirmationCode }: Props) => {
  const [state, formAction, pending] = useActionState(verifyCardHolder, initial);

  if (state.success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <NeuCard className="text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">Verified</h2>
          <p className="text-sm text-gray-500 mt-2">{state.message}</p>
        </NeuCard>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <NeuPageHeader
        title="Verify Card Holder"
        subtitle="We need a phone number to reach the card owner."
      />

      {state.message && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
          {state.message}
        </div>
      )}

      <NeuCard>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Reservation</p>
            <p className="text-xs text-gray-400 font-mono">
              {confirmationCode}
            </p>
          </div>
        </div>

        <form action={formAction} className="space-y-5">
          <input
            type="hidden"
            name="reservation_id"
            value={confirmationCode}
          />
          <NeuField
            label="Card holder phone"
            hint="Include country code"
            error={state.errors?.phone}
          >
            <NeuInput
              name="phone"
              type="tel"
              placeholder="+1 555 123 4567"
              autoComplete="tel"
              required
            />
          </NeuField>

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={pending}
          >
            {pending ? "Submitting…" : "Verify"}
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
};
