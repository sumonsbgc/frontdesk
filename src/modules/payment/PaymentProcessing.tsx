import { redirect } from "next/navigation";
import { PAID_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { PaymentStarter } from "./components/PaymentStarter";
import { PaymentTracker } from "./components/PaymentTracker";
import { paymentHref } from "./utils/paymentHref";

type PaymentProcessingProps = {
  code: string | null;
  paymentId: string | null;
  quoteId: string | null;
};

export async function PaymentProcessing({ code, paymentId, quoteId }: PaymentProcessingProps) {
  const { selected } = await getSelectedBooking(code);
  if (!selected) redirect(PAYMENT_PATH);

  const reference = { code: selected.confirmation_code, paymentId, quoteId };
  if (!paymentId) return <PaymentStarter code={reference.code} quoteId={quoteId} />;

  return (
    <PaymentTracker
      code={reference.code}
      paymentId={paymentId}
      receivedHref={paymentHref(PAID_PATH, reference)}
      failedHref={paymentHref(PAID_PATH, { ...reference, failed: true })}
    />
  );
}
