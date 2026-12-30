"use client";

import { useStartPayment } from "../hooks/useStartPayment";
import { PaymentScreen } from "./PaymentScreen";

export function PaymentStarter({ code, quoteId }: { code: string; quoteId: string | null }) {
  const { isLookingUp } = useStartPayment(code, quoteId);

  return (
    <PaymentScreen
      warnBeforeLeaving={!isLookingUp}
      title={isLookingUp ? "Looking for your payment" : "Processing your payment"}
      body={isLookingUp ? "You won’t be charged again. This can take up to a minute." : "This usually takes a few seconds."}
    />
  );
}
