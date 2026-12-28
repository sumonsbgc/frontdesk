"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { runAction } from "@/lib/api/errors/runAction";
import { cn } from "@/lib/utils";
import { resendSignInCode, startOver, submitSignInCode, type CodeFormState } from "../actions/auth.actions";

const CODE_LENGTH = 6;
const RESEND_AFTER_SECONDS = 60;

export function CodeEntry({ next, sentTo }: { next: string | null; sentTo: string }) {
  const [state, submit, verifying] = useActionState<CodeFormState, FormData>(submitSignInCode, null);
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_AFTER_SECONDS);
  const [resent, setResent] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [resending, startResend] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const failure = state && !state.ok ? state.message : null;

  function changeCode(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    if (digits.length === CODE_LENGTH) formRef.current?.requestSubmit();
  }

  function resend() {
    setResent(null);
    startResend(async () => {
      const result = await runAction(resendSignInCode);
      if (!result.ok) {
        setResent({ tone: "error", text: result.message });
        return;
      }
      setResent({ tone: "info", text: `A new code is on its way to ${sentTo}.` });
      setCode("");
      setCooldown(RESEND_AFTER_SECONDS);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <form ref={formRef} action={submit} className="flex flex-col gap-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <label htmlFor="code" className="sr-only">
          6-digit code
        </label>
        <div className="relative">
          <input
            id="code"
            name="code"
            value={code}
            onChange={(event) => changeCode(event.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={CODE_LENGTH}
            autoFocus
            aria-invalid={failure ? true : undefined}
            aria-describedby={failure ? "code-error" : undefined}
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
          />
          <div aria-hidden className="grid grid-cols-6 gap-2">
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const digit = code[index];
              const active = index === code.length && !verifying;
              return (
                <div
                  key={index}
                  className={cn(
                    "flex h-14 items-center justify-center rounded-2xl neu-well font-display text-[24px] tabular-nums transition-[box-shadow]",
                    failure ? "ring-2 ring-brand" : active ? "ring-2 ring-brand/50" : null,
                  )}
                >
                  {digit ?? (active ? <span className="h-6 w-px animate-pulse bg-ink" /> : null)}
                </div>
              );
            })}
          </div>
        </div>
        {failure ? (
          <div id="code-error">
            <FormNotice tone="error">{failure}</FormNotice>
          </div>
        ) : null}
        <Button type="submit" size="lg" className="w-full" disabled={verifying || code.length !== CODE_LENGTH}>
          {verifying ? "Checking code…" : "Sign in"}
        </Button>
      </form>
      {resent ? <FormNotice tone={resent.tone}>{resent.text}</FormNotice> : null}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || resending}
          className="font-semibold text-brand disabled:text-mist"
        >
          {resending ? "Sending…" : cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
        </button>
        <form action={startOver}>
          <button type="submit" className="font-semibold text-console-label hover:text-ink">
            Use a different email or code
          </button>
        </form>
      </div>
    </div>
  );
}
