import { Suspense } from "react";
import { Order, OrderSkeleton } from "@/modules/cart/Order";

export const metadata = { title: "Order overview" };

export default function OverviewPage() {
  return (
    <Suspense fallback={<OrderSkeleton />}>
      <Order step="overview" />
    </Suspense>
  );
}
