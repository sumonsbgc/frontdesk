"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock, ArrowRight, Lock } from "lucide-react";
import type { IAddon } from "@/models/Addon";
import type { Reservation } from "@/models/Reservation";
import { useModal } from "@/lib/modal/ModalProvider";
import { useCartStore } from "@/store/useCartStore";
import { createLineItemFromAddon, getNights, moneyFormat } from "@/lib/helpers";
import type { CartKey } from "@/models/Cart";

interface Props {
  addon: IAddon;
  reservation: Reservation | null;
}

export const PayLaterModal = ({ addon, reservation }: Props) => {
  const { closeModal } = useModal();
  const router = useRouter();
  const addToCart = useCartStore((s) => s.addToCart);
  const [isPending, startTransition] = useTransition();

  const nights = reservation
    ? getNights(reservation.checkIn, reservation.checkOut)
    : 0;

  const handlePay = () => {
    startTransition(() => {
      const lineItem = createLineItemFromAddon(addon, nights);
      addToCart(addon.slug as CartKey, {
        isTaken: true,
        amount: addon.price,
        lineItem: { ...lineItem, amount: addon.price },
      });
      closeModal();
      router.push("/reservation/cart");
    });
  };

  return (
    <div className="space-y-5 px-1">
      {/* Header */}
      <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
        <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center">
          <Clock className="w-5 h-5 text-brand" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Pay Later</h3>
          <p className="text-xs text-gray-400">Deferred payment option</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 leading-relaxed">
        Extend your reservation for an additional day. Payment is handled at the
        front desk during extension.
      </p>

      {/* Billing table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex justify-between px-4 py-3 bg-gray-50 border-b border-gray-100 text-xs font-bold uppercase tracking-wide text-gray-500">
          <span>Billing Details</span>
          <span>Amount</span>
        </div>

        <div className="flex justify-between px-4 py-3 text-sm border-b border-gray-50">
          <span className="text-gray-500">Late Pay Fee</span>
          <span className="font-semibold text-gray-800">
            {moneyFormat(addon.price)}
          </span>
        </div>

        <div className="flex justify-between px-4 py-3 text-sm">
          <div>
            <p className="font-medium text-brand">Extended Stay</p>
            <p className="text-xs text-gray-400">(Pay later at front desk)</p>
          </div>
          <span className="font-semibold text-gray-400 self-center text-xs italic">
            At front desk
          </span>
        </div>

        <div className="flex justify-between px-4 py-3 bg-gray-50 border-t border-gray-100">
          <span className="font-bold text-gray-900">Total Due Now</span>
          <span className="font-black text-brand text-lg">
            {moneyFormat(addon.price)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <button
        type="button"
        onClick={handlePay}
        disabled={isPending}
        className="w-full btn-brand flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{moneyFormat(addon.price)} — Pay Now</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
        <Lock className="w-3 h-3" />
        Secure payment — 256-bit SSL
      </p>
    </div>
  );
};
