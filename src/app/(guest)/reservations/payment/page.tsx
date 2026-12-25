import { Suspense } from "react";
import { Order, OrderSkeleton } from "@/modules/cart/Order";

export const metadata = { title: "Payment" };

export default function PaymentPage() {
  return (
    <Suspense fallback={<OrderSkeleton />}>
      <Order step="payment" />
    </Suspense>
  );
}
