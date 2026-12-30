"use client";

import { preconnect } from "react-dom";
import { useCardSession } from "../hooks/useCardSession";
import type { PaymentMode } from "../types/payment.types";
import { unavailableReason } from "../utils/unavailableReason";
import { CardFormProblem } from "./CardFormProblem";
import { CardFormSkeleton } from "./CardFormSkeleton";
import { LiveCardPayment } from "./LiveCardPayment";
import { SandboxCardPayment } from "./SandboxCardPayment";
import { UnavailableCardPayment } from "./UnavailableCardPayment";

const HOLD_NEEDS_CARD = "A security deposit needs a real card, and this site is taking test payments only right now. Please call the front desk.";
const CARD_FORM_HOST = "https://pay.guesty.com";

type CardPaymentProps = {
  code: string;
  amount: number;
  currency: string;
  quoteId?: string | null;
  mode?: PaymentMode;
};

export function CardPayment({ code, amount, currency, quoteId = null, mode = "cart" }: CardPaymentProps) {
  preconnect(CARD_FORM_HOST);
  const { session, problem, retry } = useCardSession(code);
  const payment = { code, mode, quoteId, amount, currency };

  if (problem) return <CardFormProblem message={problem} onRetry={retry} />;
  if (!session) return <CardFormSkeleton />;

  const reason = unavailableReason(session);
  if (reason && !session.provider_id) return <UnavailableCardPayment payment={payment} reason={reason} />;
  if (session.mode === "sandbox" && mode === "deposit") return <UnavailableCardPayment payment={payment} reason={HOLD_NEEDS_CARD} />;
  if (session.mode === "sandbox") return <SandboxCardPayment payment={payment} />;
  return <LiveCardPayment payment={payment} session={session} />;
}
