"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { PAID_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import { finishBalancePaymentAction, finishCardPaymentAction } from "../actions/payment.actions";
import type { CardPaymentSession } from "../types/payment.types";

const SETTLED_STATUSES = new Set(["succeeded", "processing", "requires_capture"]);

function completePath(session: CardPaymentSession, added: boolean): string {
  const query = new URLSearchParams({
    payment: session.paymentId,
    ...(session.quoteId ? { order: session.quoteId } : { for: "balance" }),
    ...(added ? {} : { pending: "1" }),
  });
  return `${PAID_PATH}?${query.toString()}`;
}

export function CardPaymentForm({ code, session }: { code: string; session: CardPaymentSession }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fail = (message: string) => {
    setError(message);
    setPaying(false);
  };

  const pay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setError(null);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}${completePath(session, false)}` },
      redirect: "if_required",
    });

    if (result.error) return fail(result.error.message ?? "Your card was not charged. Try again.");
    if (!SETTLED_STATUSES.has(result.paymentIntent.status)) return fail("Your payment needs another step. Try again.");

    const { paymentId, quoteId } = session;
    const finished = await runAction(() =>
      quoteId ? finishCardPaymentAction(code, quoteId, paymentId) : finishBalancePaymentAction(code, paymentId),
    );
    router.replace(completePath(session, finished.ok && finished.data.added));
  };

  return (
    <form onSubmit={pay} className="flex flex-col gap-4">
      {session.mode === "sandbox" ? (
        <p className="rounded-xl neu-well px-3 py-2 text-[12.5px] font-semibold text-brand-deep">
          Test mode: use a Stripe test card.
        </p>
      ) : null}
      <PaymentElement options={{ layout: "tabs" }} />
      {error ? (
        <p role="alert" className="rounded-xl neu-well px-3 py-2.5 text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={!stripe || !elements || paying}>
        {paying ? <Loader2 className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
        {paying ? "Processing…" : `Pay ${formatMoney(session.amount, session.currency)}`}
      </Button>
      <p className="flex items-center gap-2 text-[12px] text-console-label">
        <Lock className="size-3.5" aria-hidden />
        Card details go straight to Stripe and never touch our servers.
      </p>
    </form>
  );
}
