"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ShoppingCart,
  User,
  MapPin,
  Trash2,
} from "lucide-react";
import {
  useCartStore,
  selectActiveCartItems,
  selectCartSubtotal,
  selectCartTax,
  selectCartTotal,
} from "@/store";
import { useReservationStore } from "@/store/useReservationStore";
import { moneyFormat } from "@/lib/helpers";
import type { CartKey } from "@/models/Cart";

export const CartOverview = () => {
  const router = useRouter();
  const reservation = useReservationStore((s) => s.reservation);
  const items = useCartStore((s) => s.items);
  const serviceItems = useCartStore((s) => s.serviceItems);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const removeServiceItem = useCartStore((s) => s.removeServiceItem);

  const activeItems = selectActiveCartItems(items);
  const subtotal = selectCartSubtotal(items, serviceItems);
  const tax = selectCartTax(subtotal);
  const total = selectCartTotal(subtotal, tax);

  const hasItems = activeItems.length > 0 || serviceItems.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Back */}
      <button
        type="button"
        onClick={() => router.push("/reservation/manage")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Manage
      </button>

      <div className="flex items-center gap-3 mb-8">
        <ShoppingCart className="w-6 h-6 text-brand" />
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Your Cart
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
        {/* Left — Guest + Room info + items */}
        <div className="lg:col-span-3 space-y-6">
          {/* Guest Information */}
          {reservation?.guest && (
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Guest Information
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-400 block text-xs mb-0.5">
                    Name
                  </span>
                  <span className="font-semibold text-gray-800">
                    {reservation.guest.fullName}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs mb-0.5">
                    Email
                  </span>
                  <span className="font-semibold text-gray-800">
                    {reservation.guest.email}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs mb-0.5">
                    Phone
                  </span>
                  <span className="font-semibold text-gray-800">
                    {reservation.guest.phone || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Room Details */}
          {reservation?.listing && (
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Room Details
                </h3>
              </div>
              <p className="text-sm font-semibold text-gray-800">
                {reservation.listing.title || reservation.listing.nickname}
              </p>
              {reservation.listing.address && (
                <p className="text-sm text-gray-500 mt-0.5">
                  {reservation.listing.address}
                </p>
              )}
            </div>
          )}

          {/* Cart Items */}
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                Cart Items ({activeItems.length + serviceItems.length})
              </h3>
            </div>

            {!hasItems ? (
              <div className="px-5 py-12 text-center">
                <ShoppingCart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400">Your cart is empty</p>
                <button
                  type="button"
                  onClick={() => router.push("/reservation/manage")}
                  className="mt-4 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
                >
                  Browse addons
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {activeItems.map(({ key, item }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between px-5 py-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {item.lineItem?.title || key}
                      </p>
                      {item.lineItem?.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {item.lineItem.description.replace(/<[^>]*>/g, "")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">
                        {moneyFormat(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(key as CartKey)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        aria-label={`Remove ${key}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {serviceItems.map((si) => (
                  <div
                    key={si.slug}
                    className="flex items-center justify-between px-5 py-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {si.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">
                        {moneyFormat(si.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeServiceItem(si.slug)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        aria-label={`Remove ${si.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Summary + action */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-[100px] space-y-4">
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">
                  Order Summary
                </h3>
              </div>
              <div className="px-5 py-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium text-gray-700">
                    {moneyFormat(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax (15%)</span>
                  <span className="font-medium text-gray-700">
                    {moneyFormat(tax)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-100">
                  <span className="text-base font-bold text-gray-900">
                    Total
                  </span>
                  <span className="text-xl font-black text-brand">
                    {moneyFormat(total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/reservation/payment")}
              disabled={!hasItems}
              className="w-full btn-brand flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Proceed to Payment</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => router.push("/reservation/manage")}
              className="w-full py-3 rounded-6xl text-sm font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors text-center"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
