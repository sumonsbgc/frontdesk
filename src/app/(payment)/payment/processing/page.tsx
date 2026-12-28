import { Suspense } from "react";
import { PaymentCompleteSkeleton } from "@/modules/payment/PaymentComplete";
import { PaymentProcessing } from "@/modules/payment/PaymentProcessing";
import { recordId } from "@/modules/payment/services/outcome.service";

export const metadata = { title: "Processing your payment" };

async function ProcessingFromParams({ searchParams }: PageProps<"/payment/processing">) {
  const { payment, order } = await searchParams;
  return <PaymentProcessing paymentId={recordId(payment)} quoteId={recordId(order)} />;
}

export default function PaymentProcessingPage(props: PageProps<"/payment/processing">) {
  return (
    <Suspense fallback={<PaymentCompleteSkeleton />}>
      <ProcessingFromParams {...props} />
    </Suspense>
  );
}
