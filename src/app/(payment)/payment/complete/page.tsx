import { Suspense } from "react";
import { PaymentComplete, PaymentCompleteSkeleton } from "@/modules/payment/PaymentComplete";
import { recordId } from "@/modules/payment/services/outcome.service";

export const metadata = { title: "Payment" };

async function OutcomeFromParams({ searchParams }: PageProps<"/payment/complete">) {
  const { for: purpose, payment, order, failed } = await searchParams;

  return (
    <PaymentComplete
      query={{
        balance: purpose === "balance",
        failed: failed === "1",
        paymentId: recordId(payment),
        quoteId: recordId(order),
      }}
    />
  );
}

export default function PaymentCompletePage(props: PageProps<"/payment/complete">) {
  return (
    <Suspense fallback={<PaymentCompleteSkeleton />}>
      <OutcomeFromParams {...props} />
    </Suspense>
  );
}
