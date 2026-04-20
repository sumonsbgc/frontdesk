"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingCart, Minus, Plus } from "lucide-react";
import type { IAddon } from "@/models/Addon";
import { AddonSlugs } from "@/modules/shared/const";
import { useCartStore } from "@/store/useCartStore";
import { useReservationStore } from "@/store/useReservationStore";
import { createLineItemFromAddon, calcPetFee, getNights, moneyFormat } from "@/lib/helpers";
import type { CartKey } from "@/models/Cart";
import { useModal } from "@/lib/modal/ModalProvider";
import { ExtendStayModal } from "./ExtendStayModal";

interface Props {
  addon: IAddon;
  reservationId: string;
  confirmationCode?: string;
}

const ShowSelectedAddon = ({ addon, reservationId, confirmationCode }: Props) => {
  const router = useRouter();
  const { showModal } = useModal();
  const addToCart = useCartStore((s) => s.addToCart);
  const reservation = useReservationStore((s) => s.reservation);
  const [petCount, setPetCount] = useState(1);

  const goBack = () => router.push("/reservation/manage");

  const isPetAddon = addon.slug === AddonSlugs.ADD_PETS;
  const isExtendStay = addon.slug === AddonSlugs.EXTEND_STAY;

  const nights = reservation
    ? getNights(reservation.checkIn, reservation.checkOut)
    : 1;

  const petTotal = isPetAddon
    ? calcPetFee(addon.sanitizationFee, addon.dailyPetFee, nights, petCount)
    : 0;

  const displayPrice = isPetAddon ? petTotal : addon.price;

  const handleAddToCart = () => {
    if (isExtendStay) {
      showModal(<ExtendStayModal reservation={reservation} />, {
        maxWidth: "max-w-[700px] sm:max-w-[860px]",
      });
      return;
    }

    const lineItem = createLineItemFromAddon(addon, nights);

    const cartKey = addon.slug as CartKey;
    const amount = isPetAddon ? petTotal : addon.price;

    addToCart(cartKey, {
      isTaken: true,
      amount,
      lineItem: {
        ...lineItem,
        amount,
      },
      ...(isPetAddon && { totalPets: petCount }),
    });

    router.push("/reservation/cart");
  };

  return (
    <div className="rounded-2xl border border-gray-200 shadow-sm mb-6 bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <button
          type="button"
          onClick={goBack}
          className="flex items-center justify-center size-8 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h2 className="text-lg font-semibold text-gray-900">{addon.title}</h2>
      </div>

      <div className="px-5 py-6">
        {/* Icon + price */}
        <div className="flex flex-col items-center mb-5">
          <Image
            src={String(addon.icon)}
            width={80}
            height={80}
            alt={addon.title}
            className="object-contain"
            unoptimized
          />
          {displayPrice > 0 && (
            <p className="text-brand text-lg font-bold mt-3">
              {moneyFormat(displayPrice)}
            </p>
          )}
        </div>

        {/* Description */}
        {addon.description && (
          <div
            className="text-sm text-gray-600 leading-relaxed mb-5 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: addon.description }}
          />
        )}

        {/* Pet selector */}
        {isPetAddon && (
          <PetSelector
            petCount={petCount}
            setPetCount={setPetCount}
            dailyPetFee={addon.dailyPetFee}
            sanitizationFee={addon.sanitizationFee}
            nights={nights}
            total={petTotal}
          />
        )}

        {/* Add to Cart button */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full bg-brand text-white rounded-full py-3 font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          {isExtendStay ? "Extend Stay" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
};

export default ShowSelectedAddon;

/* ── Pet Selector ────────────────────────────────────────── */

function PetSelector({
  petCount,
  setPetCount,
  dailyPetFee,
  sanitizationFee,
  nights,
  total,
}: {
  petCount: number;
  setPetCount: (count: number) => void;
  dailyPetFee: number;
  sanitizationFee: number;
  nights: number;
  total: number;
}) {
  const clamp = (val: number) => Math.max(1, Math.min(5, val));

  return (
    <div className="mb-5 space-y-4">
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">
          Number of pets
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setPetCount(clamp(petCount - 1))}
            disabled={petCount <= 1}
            className="flex items-center justify-center size-10 rounded-xl border-2 border-gray-200 text-gray-600 hover:border-brand hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xl font-bold text-gray-900 w-8 text-center">
            {petCount}
          </span>
          <button
            type="button"
            onClick={() => setPetCount(clamp(petCount + 1))}
            disabled={petCount >= 5}
            className="flex items-center justify-center size-10 rounded-xl border-2 border-gray-200 text-gray-600 hover:border-brand hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-gray-50 p-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>
            Daily pet fee ({petCount} {petCount === 1 ? "pet" : "pets"} x{" "}
            {nights} {nights === 1 ? "night" : "nights"})
          </span>
          <span>{moneyFormat(dailyPetFee * nights * petCount)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Sanitization fee</span>
          <span>{moneyFormat(sanitizationFee)}</span>
        </div>
        <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
          <span>Total</span>
          <span className="text-brand">{moneyFormat(total)}</span>
        </div>
      </div>
    </div>
  );
}
