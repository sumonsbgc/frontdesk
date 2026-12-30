"use client";

import { formatMoney } from "@/lib/utils";
import type { CardPaymentDetails, PayingPhase } from "../types/payment.types";
import { PaymentScreen } from "./PaymentScreen";

type PaymentOverlayProps = { payment: CardPaymentDetails; phase: PayingPhase | null };

export function PaymentOverlay({ payment, phase }: PaymentOverlayProps) {
  if (!phase) return null;

  const charging = payment.mode === "deposit" ? "Placing the hold on your card" : "Processing your payment";
  const isCheckingCard = phase === "card";

  return (
    <PaymentScreen
      warnBeforeLeaving
      title={isCheckingCard ? "Checking your card" : charging}
      amount={formatMoney(payment.amount, payment.currency)}
      body={isCheckingCard ? "If your bank asks for approval, follow the steps in its window." : "This usually takes a few seconds."}
    />
  );
}
