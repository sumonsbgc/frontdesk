import { Suspense } from "react";
import { Payment, PaymentSkeleton } from "@/modules/payment/Payment";

export const metadata = { title: "Payment" };

async function PaymentFromParams({ searchParams }: PageProps<"/payment">) {
  const { from } = await searchParams;
  return <Payment fromCheckIn={from === "check-in"} />;
}

export default function PaymentPage(props: PageProps<"/payment">) {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentFromParams {...props} />
    </Suspense>
  );
}
