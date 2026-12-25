"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { TextField } from "@/components/frontdesk/TextField";
import { requestBookingAccess } from "../actions/auth.actions";
import { confirmationCodeSchema } from "../schemas/signIn.schemas";

export function BookingCodeForm({ next, presetCode }: { next: string | null; presetCode: string | null }) {
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: { confirmationCode: presetCode ?? "" },
    validators: { onSubmit: confirmationCodeSchema },
    onSubmit: ({ value }) => {
      setFailure(null);
      startTransition(async () => {
        const result = await requestBookingAccess(value, next);
        if (!result.ok) setFailure(result.message);
      });
    },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="confirmationCode">
        {(field) => (
          <TextField
            label="Confirmation code"
            name={field.name}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="e.g. HM2X9K4P"
            className="font-mono tracking-[0.08em] uppercase placeholder:font-sans placeholder:tracking-normal placeholder:normal-case"
            value={field.state.value}
            onChange={(event) => field.handleChange(event.target.value)}
            onBlur={field.handleBlur}
            error={field.state.meta.errors[0]?.message}
            hint="It's in your booking confirmation. We'll send a code to the email on the booking."
          />
        )}
      </form.Field>
      {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Finding your booking…" : "Find my booking"}
        {pending ? null : <ArrowRight aria-hidden />}
      </Button>
    </form>
  );
}
