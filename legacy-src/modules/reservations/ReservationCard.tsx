"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Calendar, Users, ArrowRight } from "lucide-react";
import type { Reservation } from "@/models/Reservation";
import { useReservationStore } from "@/store/useReservationStore";
import { setActiveReservation } from "@/lib/lib";
import { formatDate, moneyFormat } from "@/lib/helpers";

type Props = {
  reservation: Reservation;
};

export const ReservationCard = ({ reservation }: Props) => {
  const router = useRouter();
  const setActiveCode = useReservationStore((s) => s.setActiveCode);
  const setReservation = useReservationStore((s) => s.setReservation);

  const {
    listing,
    confirmationCode,
    checkIn,
    checkOut,
    guestsCount,
    status,
    actualBalanceDue,
  } = reservation;

  const isConfirmed =
    status?.toLowerCase() === "confirmed" ||
    status?.toLowerCase() === "checked_in";

  const handleManageStay = async () => {
    setActiveCode(confirmationCode);
    setReservation(reservation);
    await setActiveReservation(confirmationCode, checkOut);
    router.push("/reservation/manage");
  };

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 hover:shadow-card-hover transition-all overflow-hidden group">
      {/* Property image */}
      <div className="relative w-full h-44 sm:h-52 overflow-hidden">
        {listing?.picture ? (
          <Image
            src={listing.picture}
            alt={listing.title || listing.nickname || "Property"}
            fill
            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
            unoptimized
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-sm">No image</span>
          </div>
        )}
        {/* Status badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
              isConfirmed
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {status || "Unknown"}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-3">
        {/* Title + code */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
            {listing?.title || listing?.nickname || "Property"}
          </h3>
          {listing?.address && (
            <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
              {listing.address}
            </p>
          )}
        </div>

        {/* Confirmation code */}
        <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
          <span className="text-xs text-gray-500 font-medium">
            #{confirmationCode}
          </span>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4 text-brand shrink-0" />
          <span className="font-medium">{formatDate(checkIn)}</span>
          <ArrowRight className="w-3 h-3 text-gray-300" />
          <span className="font-medium">{formatDate(checkOut)}</span>
        </div>

        {/* Guests */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Users className="w-4 h-4 text-gray-400" />
          <span>
            {guestsCount} {guestsCount === 1 ? "Guest" : "Guests"}
          </span>
        </div>

        {/* Balance + CTA */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            {actualBalanceDue > 0 && (
              <div>
                <span className="text-xs text-gray-400">Balance Due</span>
                <p className="text-lg font-black text-brand">
                  {moneyFormat(actualBalanceDue)}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleManageStay}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-brand hover:bg-brand-dark transition-colors"
          >
            Manage Stay
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
