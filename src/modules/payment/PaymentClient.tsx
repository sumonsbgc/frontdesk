"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle } from "lucide-react";
import type { Reservation } from "@/models/Reservation";
import {
  useCartStore,
  selectActiveCartItems,
  selectCartSubtotal,
  selectCartTax,
  selectCartTotal,
} from "@/store";
import { ReservationSummaryCard } from "./ReservationSummaryCard";
import { CartSummary } from "./CartSummary";
import { PaymentForm } from "./PaymentForm";
import { submitPayment } from "./services/submitPayment";

type Props = {
  reservation: Reservation;
};

export const PaymentClient = ({ reservation }: Props) => {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const serviceItems = useCartStore((s) => s.serviceItems);
  const resetCart = useCartStore((s) => s.resetCart);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const activeItems = selectActiveCartItems(items);
  const subtotal = selectCartSubtotal(items, serviceItems);
  const tax = selectCartTax(subtotal);
  const total = selectCartTotal(subtotal, tax);

  const hasItems = activeItems.length > 0 || serviceItems.length > 0;

  const handleSubmit = async (data: {
    cardholderName: string;
    cardNumber: string;
    expirationDate: string;
    cvc: string;
  }) => {
    setError(null);

    const lineItems = [
      ...activeItems.map(({ item }) => ({
        slug: item.lineItem?.slug ?? "",
        title: item.lineItem?.title ?? "",
        amount: item.amount,
        normalType: item.lineItem?.normalType ?? "",
      })),
      ...serviceItems.map((si) => ({
        slug: si.slug,
        title: si.title,
        amount: si.amount,
        normalType: si.normalType,
      })),
    ];

    const result = await submitPayment({
      reservationId: reservation.id,
      confirmationCode: reservation.confirmationCode,
      amount: subtotal,
      tax,
      total,
      cardholderName: data.cardholderName,
      cardNumber: data.cardNumber,
      expirationDate: data.expirationDate,
      cvc: data.cvc,
      lineItems,
    });

    if (result.success) {
      setSuccess(true);
      resetCart();
      setTimeout(() => {
        router.push("/reservation/manage");
      }, 3000);
    } else {
      setError(result.message);
    }
  };

  if (success) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-8 sm:p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-500 text-sm">
            Your payment has been processed. Redirecting to your reservation...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Back button */}
      <button
        type="button"
        onClick={() => router.push("/reservation/cart")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </button>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
        Checkout
      </h1>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
        {/* Left column: form + summary */}
        <div className="lg:col-span-3 space-y-6">
          <ReservationSummaryCard reservation={reservation} />
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 sm:p-6">
            <PaymentForm
              onSubmit={handleSubmit}
              isDisabled={!hasItems}
            />
          </div>
        </div>

        {/* Right column: cart summary */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-[100px]">
            <CartSummary />
          </div>
        </div>
      </div>
    </div>
  );
};
