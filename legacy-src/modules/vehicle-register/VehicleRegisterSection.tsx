"use client";

import { useActionState } from "react";
import { Car, CheckCircle2 } from "lucide-react";
import {
  NeuButton,
  NeuCard,
  NeuField,
  NeuInput,
  NeuPageHeader,
} from "@/components/ui/neumorphic";
import { registerVehicle } from "./services/registerVehicle";

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

const initial: SubmitState = { success: false };

export const VehicleRegisterSection = () => {
  const [state, formAction, pending] = useActionState(registerVehicle, initial);

  if (state.success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <NeuCard className="text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">Vehicle registered</h2>
          <p className="text-sm text-gray-500 mt-2">
            Your vehicle is now on file for this stay.
          </p>
        </NeuCard>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <NeuPageHeader
        title="Vehicle Registration"
        subtitle="Register your plate so parking stays hassle-free."
      />

      {state.message && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
          {state.message}
        </div>
      )}

      <NeuCard>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-foreground/80">
            Your vehicle details
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          <NeuField
            label="License plate number"
            error={state.errors?.vehicle_number}
          >
            <NeuInput
              name="vehicle_number"
              autoComplete="off"
              placeholder="e.g. ABC 1234"
              required
            />
          </NeuField>

          <NeuField
            label="Vehicle type (optional)"
            hint="Sedan, SUV, pickup, motorcycle…"
            error={state.errors?.vehicle_type}
          >
            <NeuInput name="vehicle_type" placeholder="Sedan" />
          </NeuField>

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={pending}
          >
            {pending ? "Saving…" : "Register vehicle"}
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
};
