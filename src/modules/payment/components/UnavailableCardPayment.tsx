import type { CardPaymentDetails } from "../types/payment.types";
import { CardFieldsPreview } from "./CardFieldsPreview";
import { PayButton } from "./PayButton";
import { PaymentError } from "./PaymentError";

type UnavailableCardPaymentProps = { payment: CardPaymentDetails; reason: string };

export function UnavailableCardPayment({ payment, reason }: UnavailableCardPaymentProps) {
  return (
    <div className="flex flex-col gap-4">
      <CardFieldsPreview />
      <PaymentError message={reason} />
      <PayButton payment={payment} isDisabled />
    </div>
  );
}
