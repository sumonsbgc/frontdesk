import { Suspense } from "react";
import { PaymentComplete, PaymentCompleteSkeleton } from "@/modules/payment/PaymentComplete";

export const metadata = { title: "Payment received" };

async function OutcomeFromParams({ searchParams }: PageProps<"/payment/complete">) {
  const { pending, for: purpose } = await searchParams;
  return <PaymentComplete balance={purpose === "balance"} waiting={pending === "1"} />;
}

export default function PaymentCompletePage(props: PageProps<"/payment/complete">) {
  return (
    <Suspense fallback={<PaymentCompleteSkeleton />}>
      <OutcomeFromParams {...props} />
    </Suspense>
  );
}
