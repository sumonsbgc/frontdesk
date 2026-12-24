import { redirect } from "next/navigation";
import { Suspense } from "react";
import { verifySession } from "@/lib/session";
import { CartOverview } from "@/modules/cart/CartOverview";

const CartLoading = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
    <div className="h-8 w-24 skeleton rounded-lg mb-8" />
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white rounded-2xl h-32 skeleton" />
        <div className="bg-white rounded-2xl h-32 skeleton" />
        <div className="bg-white rounded-2xl h-48 skeleton" />
      </div>
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl h-56 skeleton" />
      </div>
    </div>
  </div>
);

async function CartContent() {
  const { isAuthenticated } = await verifySession();

  if (!isAuthenticated) {
    redirect("/");
  }

  return <CartOverview />;
}

const CartPage = () => {
  return (
    <Suspense fallback={<CartLoading />}>
      <CartContent />
    </Suspense>
  );
};

export default CartPage;
