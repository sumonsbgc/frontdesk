"use client";

import Image from "next/image";
import { Calendar, Users } from "lucide-react";
import type { Reservation } from "@/models/Reservation";
import { formatDate, getNights } from "@/lib/helpers";

type Props = {
  reservation: Reservation;
};

export const ReservationSummaryCard = ({ reservation }: Props) => {
  const { listing, checkIn, checkOut, guestsCount } = reservation;
  const nights = getNights(checkIn, checkOut);

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
      {/* Property image */}
      {listing?.picture && (
        <div className="relative w-full h-40 sm:h-48">
          <Image
            src={listing.picture}
            alt={listing.title || listing.nickname || "Property"}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      <div className="p-5 space-y-4">
        {/* Property name */}
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {listing?.title || listing?.nickname || "Property"}
          </h3>
          {listing?.address && (
            <p className="text-sm text-gray-500 mt-0.5">{listing.address}</p>
          )}
        </div>

        {/* Dates */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-brand shrink-0" />
            <div>
              <span className="text-xs text-gray-400 block">Check-in</span>
              <span className="font-semibold text-gray-800">
                {formatDate(checkIn)}
              </span>
            </div>
          </div>

          <div className="hidden sm:block text-gray-300">|</div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-brand shrink-0" />
            <div>
              <span className="text-xs text-gray-400 block">Check-out</span>
              <span className="font-semibold text-gray-800">
                {formatDate(checkOut)}
              </span>
            </div>
          </div>
        </div>

        {/* Guest count and nights */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-gray-600">
            <Users className="w-4 h-4 text-gray-400" />
            <span>
              {guestsCount} {guestsCount === 1 ? "Guest" : "Guests"}
            </span>
          </div>
          {nights > 0 && (
            <span className="text-gray-400">
              {nights} {nights === 1 ? "night" : "nights"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
