"use client";

import {
  useCartStore,
  selectActiveCartItems,
  selectCartSubtotal,
  selectCartTax,
  selectCartTotal,
} from "@/store";
import { moneyFormat } from "@/lib/helpers";

export const CartSummary = () => {
  const items = useCartStore((s) => s.items);
  const serviceItems = useCartStore((s) => s.serviceItems);

  const activeItems = selectActiveCartItems(items);
  const subtotal = selectCartSubtotal(items, serviceItems);
  const tax = selectCartTax(subtotal);
  const total = selectCartTotal(subtotal, tax);

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="text-base font-bold text-gray-900">Order Summary</h3>
      </div>

      <div className="divide-y divide-gray-50">
        {/* Cart items */}
        {activeItems.map(({ key, item }) => (
          <div
            key={key}
            className="flex items-center justify-between px-5 py-3"
          >
            <span className="text-sm text-gray-700">
              {item.lineItem?.title || key}
            </span>
            <span className="text-sm font-semibold text-gray-800">
              {moneyFormat(item.amount)}
            </span>
          </div>
        ))}

        {/* Service items */}
        {serviceItems.map((si) => (
          <div
            key={si.slug}
            className="flex items-center justify-between px-5 py-3"
          >
            <span className="text-sm text-gray-700">{si.title}</span>
            <span className="text-sm font-semibold text-gray-800">
              {moneyFormat(si.amount)}
            </span>
          </div>
        ))}

        {/* Empty state */}
        {activeItems.length === 0 && serviceItems.length === 0 && (
          <div className="px-5 py-6 text-center text-sm text-gray-400">
            No items in cart
          </div>
        )}
      </div>

      {/* Totals */}
      {(activeItems.length > 0 || serviceItems.length > 0) && (
        <div className="border-t border-gray-200 px-5 py-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium text-gray-700">
              {moneyFormat(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Tax (15%)</span>
            <span className="font-medium text-gray-700">
              {moneyFormat(tax)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <span className="text-base font-bold text-gray-900">Total</span>
            <span className="text-lg font-black text-brand">
              {moneyFormat(total)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
