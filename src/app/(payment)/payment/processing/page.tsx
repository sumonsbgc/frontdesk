import { Suspense } from "react";
import { PaymentProcessing } from "@/modules/payment/PaymentProcessing";
import { PaymentStageSkeleton } from "@/modules/payment/components/PaymentStage";
import { recordId } from "@/modules/payment/services/outcome.service";
import { bookingCode } from "@/modules/payment/utils/bookingCode";

export const metadata = { title: "Processing your payment" };

async function ProcessingFromParams({ searchParams }: PageProps<"/payment/processing">) {
  const { booking, payment, order } = await searchParams;
  return <PaymentProcessing code={bookingCode(booking)} paymentId={recordId(payment)} quoteId={recordId(order)} />;
}

export default function PaymentProcessingPage(props: PageProps<"/payment/processing">) {
  return (
    <Suspense fallback={<PaymentStageSkeleton />}>
      <ProcessingFromParams {...props} />
    </Suspense>
  );
}
