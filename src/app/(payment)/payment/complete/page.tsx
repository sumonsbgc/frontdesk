import { Suspense } from "react";
import { PaymentComplete, PaymentCompleteSkeleton } from "@/modules/payment/PaymentComplete";
import { recordId } from "@/modules/payment/services/outcome.service";
import { bookingCode } from "@/modules/payment/utils/bookingCode";

export const metadata = { title: "Payment" };

async function OutcomeFromParams({ searchParams }: PageProps<"/payment/complete">) {
  const { booking, for: purpose, payment, order, failed } = await searchParams;

  return (
    <PaymentComplete
      query={{
        code: bookingCode(booking),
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
