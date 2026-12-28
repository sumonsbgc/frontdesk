"use client";

import { useState, useTransition } from "react";
import { useForm } from "@tanstack/react-form";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { TextField } from "@/components/frontdesk/TextField";
import { runAction } from "@/lib/api/errors/runAction";
import { requestEmailCode } from "../actions/auth.actions";
import { emailSchema } from "../schemas/signIn.schemas";

export function EmailForm({ next }: { next: string | null }) {
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm({
    defaultValues: { email: "" },
    validators: { onSubmit: emailSchema },
    onSubmit: ({ value }) => {
      setFailure(null);
      startTransition(async () => {
        const result = await runAction(() => requestEmailCode(value, next));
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
      <form.Field name="email">
        {(field) => (
          <TextField
            label="Email on your booking"
            name={field.name}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            value={field.state.value}
            onChange={(event) => field.handleChange(event.target.value)}
            onBlur={field.handleBlur}
            error={field.state.meta.errors[0]?.message}
            hint="We'll email you a 6-digit code. No password needed."
          />
        )}
      </form.Field>
      {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Sending code…" : "Email me a code"}
        {pending ? null : <ArrowRight aria-hidden />}
      </Button>
    </form>
  );
}
