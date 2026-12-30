"use client";

import { Button, buttonVariants } from "@/components/frontdesk/Button";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";
import { SupportTile } from "@/modules/catalog/components/SupportTile";
import { usePaymentStep } from "../hooks/usePaymentStep";
import { PaymentScreen } from "./PaymentScreen";

type PaymentTrackerProps = {
  code: string;
  paymentId: string;
  receivedHref: string;
  failedHref: string;
};

const IN_PROGRESS = "This usually takes a few seconds.";
const TAKING_LONG = "This is taking longer than usual. Please don’t pay again. Call the front desk if it doesn’t finish soon.";
const BANK_APPROVAL = "Approve the payment with your bank, then come back to this page.";

export function PaymentTracker(payment: PaymentTrackerProps) {
  const step = usePaymentStep(payment);
  const bankUrl = step?.state === "action_required" ? step.actionUrl : null;
  const isTakingLong = !bankUrl && step?.takingLong === true;

  return (
    <PaymentScreen
      isPaused={bankUrl !== null}
      title={bankUrl ? "Your bank needs your approval" : "Processing your payment"}
      body={bankUrl ? BANK_APPROVAL : isTakingLong ? TAKING_LONG : IN_PROGRESS}
    >
      {bankUrl ? (
        <Button asChild size="lg">
          <a href={bankUrl} target="_blank" rel="noopener noreferrer">
            Approve with your bank
          </a>
        </Button>
      ) : null}
      {isTakingLong ? (
        <SupportTile channel="call" phone={SUPPORT_PHONE} code={payment.code} className={buttonVariants({ size: "lg" })}>
          Call the front desk
        </SupportTile>
      ) : null}
    </PaymentScreen>
  );
}
