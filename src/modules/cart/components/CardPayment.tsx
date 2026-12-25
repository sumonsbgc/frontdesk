"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CreditCard, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { formatMoney } from "@/lib/utils";
import { finishBalancePaymentAction, finishCardPaymentAction, startCardPaymentAction, type PaymentMode } from "../actions/payment.actions";
import type { CardPaymentSession } from "../types";

const SETTLED_STATUSES = new Set(["succeeded", "processing", "requires_capture"]);

export const PAID_PATH = "/reservations/payment/complete";

type CardFormProps = { code: string; session: CardPaymentSession };

function CardForm({ code, session }: CardFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setError(null);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}${PAID_PATH}` },
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message ?? "Your card was not charged. Try again.");
      setPaying(false);
      return;
    }
    if (!SETTLED_STATUSES.has(result.paymentIntent.status)) {
      setError("Your payment needs another step. Try again.");
      setPaying(false);
      return;
    }

    const finished = session.quoteId ? await finishCardPaymentAction(code, session.quoteId) : await finishBalancePaymentAction(code);
    const query = new URLSearchParams({ ...(session.quoteId ? {} : { for: "balance" }), ...(finished.ok && finished.data.added ? {} : { pending: "1" }) }).toString();
    router.replace(`${PAID_PATH}${query ? `?${query}` : ""}`);
  };

  return (
    <form onSubmit={pay} className="flex flex-col gap-4">
      {session.mode === "sandbox" ? (
        <p className="rounded-xl bg-blush px-3 py-2 text-[12.5px] font-semibold text-brand-deep">Test mode: use a Stripe test card.</p>
      ) : null}
      <PaymentElement options={{ layout: "tabs" }} />
      {error ? (
        <p role="alert" className="rounded-xl bg-blush px-3 py-2.5 text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={!stripe || !elements || paying}>
        {paying ? <Loader2 className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
        {paying ? "Processing…" : `Pay ${formatMoney(session.amount, session.currency)}`}
      </Button>
      <p className="flex items-center gap-2 text-[12px] text-stone">
        <Lock className="size-3.5" aria-hidden />
        Card details go straight to Stripe and never touch our servers.
      </p>
    </form>
  );
}

export function CardPayment({ code, amount, currency, mode = "cart" }: { code: string; amount: number; currency: string; mode?: PaymentMode }) {
  const [session, setSession] = useState<CardPaymentSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const stripe = useMemo(() => (session ? loadStripe(session.publishableKey) : null), [session]);

  if (session && stripe) {
    return (
      <Elements stripe={stripe} options={{ clientSecret: session.clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#ee2751", borderRadius: "12px" } } }}>
        <CardForm code={code} session={session} />
      </Elements>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        size="lg"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await startCardPaymentAction(code, mode);
            if (result.ok) setSession(result.data);
            else setError(result.message);
          })
        }
      >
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
