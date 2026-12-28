"use client";

import { useMemo, useState, useTransition } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { formatMoney } from "@/lib/utils";
import { startCardPaymentAction } from "../actions/payment.actions";
import type { CardPaymentSession, PaymentMode } from "../types/payment.types";
import { CardPaymentForm } from "./CardPaymentForm";

const APPEARANCE = { theme: "stripe" as const, variables: { colorPrimary: "#ee2751", borderRadius: "12px" } };

type CardPaymentProps = { code: string; amount: number; currency: string; mode?: PaymentMode };

export function CardPayment({ code, amount, currency, mode = "cart" }: CardPaymentProps) {
  const [session, setSession] = useState<CardPaymentSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const stripe = useMemo(() => (session ? loadStripe(session.publishableKey) : null), [session]);

  if (session && stripe) {
    return (
      <Elements stripe={stripe} options={{ clientSecret: session.clientSecret, appearance: APPEARANCE }}>
        <CardPaymentForm code={code} session={session} />
      </Elements>
    );
  }

  const start = () =>
    startTransition(async () => {
      const result = await runAction(() => startCardPaymentAction(code, mode));
      if (result.ok) setSession(result.data);
      else setError(result.message);
    });

  return (
    <div className="flex flex-col gap-3">
      <Button type="button" size="lg" disabled={pending} onClick={start}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <CreditCard aria-hidden />}
        Pay {formatMoney(amount, currency)} by card
      </Button>
      {error ? (
        <p role="alert" className="text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
