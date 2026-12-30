"use client";

import { useCardPayment } from "../hooks/useCardPayment";
import type { CardReading } from "../types/cardForm.types";
import type { CardPaymentDetails } from "../types/payment.types";
import { CardFieldsPreview } from "./CardFieldsPreview";
import { PayButton } from "./PayButton";
import { PaymentError } from "./PaymentError";
import { SandboxNotice } from "./SandboxNotice";

const withoutCard = async (): Promise<CardReading> => ({ token: null, problem: null });

export function SandboxCardPayment({ payment }: { payment: CardPaymentDetails }) {
  const { isPaying, error, pay } = useCardPayment({ payment, readCard: withoutCard });

  return (
    <div className="flex flex-col gap-4">
      <SandboxNotice />
      <CardFieldsPreview />
      <PaymentError message={error} />
      <PayButton payment={payment} isPaying={isPaying} onPay={() => void pay()} />
    </div>
  );
}
