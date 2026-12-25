"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { TextField } from "@/components/frontdesk/TextField";
import { startOver, submitIdentity } from "../actions/auth.actions";
import { identitySchema } from "../schemas/signIn.schemas";

export function IdentityForm({ next }: { next: string | null }) {
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: { lastName: "", checkIn: "" },
    validators: { onSubmit: identitySchema },
    onSubmit: ({ value }) => {
      setFailure(null);
      startTransition(async () => {
        const result = await submitIdentity(value, next);
        if (!result.ok) setFailure(result.message);
      });
    },
  });

  return (
    <div className="flex flex-col gap-5">
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
      >
        <form.Field name="lastName">
          {(field) => (
            <TextField
              label="Last name on the booking"
              name={field.name}
              autoComplete="family-name"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
        <form.Field name="checkIn">
          {(field) => (
            <TextField
              label="Check-in date"
              name={field.name}
              type="date"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.errors[0]?.message}
            />
          )}
        </form.Field>
        {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Checking…" : "Open my booking"}
        </Button>
      </form>
      <form action={startOver}>
        <button type="submit" className="text-[13.5px] font-semibold text-stone hover:text-ink">
          Use a different code
        </button>
      </form>
    </div>
  );
}
