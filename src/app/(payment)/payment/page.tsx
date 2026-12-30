import { Suspense } from "react";
import { Payment, PaymentSkeleton } from "@/modules/payment/Payment";
import { bookingCode } from "@/modules/payment/utils/bookingCode";

export const metadata = { title: "Payment" };

async function PaymentFromParams({ searchParams }: PageProps<"/payment">) {
  const { booking, from, updated } = await searchParams;
  return <Payment code={bookingCode(booking)} fromCheckIn={from === "check-in"} orderUpdated={updated === "1"} />;
}

export default function PaymentPage(props: PageProps<"/payment">) {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentFromParams {...props} />
    </Suspense>
  );
}
