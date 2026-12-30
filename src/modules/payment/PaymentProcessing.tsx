import { redirect } from "next/navigation";
import { Panel } from "@/components/frontdesk/Panel";
import { PAID_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { PaymentTracker } from "./components/PaymentTracker";
import { paymentHref } from "./utils/paymentHref";

type PaymentProcessingProps = {
  code: string | null;
  paymentId: string | null;
  quoteId: string | null;
};

export async function PaymentProcessing({ code, paymentId, quoteId }: PaymentProcessingProps) {
  const { selected } = await getSelectedBooking(code);
  if (!selected || !paymentId) redirect(PAYMENT_PATH);

  return (
    <Panel>
      <PaymentTracker
        code={selected.confirmation_code}
        paymentId={paymentId}
        lastStage={quoteId ? "Adding your items" : "Settling your extra night"}
        receivedHref={paymentHref(PAID_PATH, { code: selected.confirmation_code, paymentId, quoteId })}
        failedHref={paymentHref(PAID_PATH, {
          code: selected.confirmation_code,
          paymentId,
          quoteId,
          failed: true,
        })}
      />
    </Panel>
  );
}
