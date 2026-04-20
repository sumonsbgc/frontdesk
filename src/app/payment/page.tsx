import { redirect } from "next/navigation";
import { Suspense } from "react";
import { verifySession } from "@/lib/session";
import { getReservation } from "@/modules/shared/services/getReservation";
import { PaymentClient } from "@/modules/payment/PaymentClient";

const PaymentLoading = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
    <div className="h-8 w-32 skeleton rounded-lg mb-8" />
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white rounded-2xl h-64 skeleton" />
        <div className="bg-white rounded-2xl h-80 skeleton" />
      </div>
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl h-72 skeleton" />
      </div>
    </div>
  </div>
);

async function PaymentContent() {
  const { isAuthenticated } = await verifySession();

  if (!isAuthenticated) {
    redirect("/");
  }

  const reservation = await getReservation();

  if (!reservation) {
    redirect("/reservations");
  }

  return <PaymentClient reservation={reservation} />;
}

const PaymentPage = () => {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentContent />
    </Suspense>
  );
};

export default PaymentPage;
