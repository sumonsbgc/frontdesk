import { Building2 } from "lucide-react";
import { getReservations } from "@/modules/shared/services/getReservations";
import { ReservationCard } from "./ReservationCard";

const EmptyState = () => (
  <div className="col-span-full py-20 text-center">
    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
      <Building2 className="w-8 h-8 text-gray-300" />
    </div>
    <h3 className="text-lg font-semibold text-gray-700 mb-1">
      No reservations found
    </h3>
    <p className="text-sm text-gray-400">
      Your upcoming and past reservations will appear here.
    </p>
  </div>
);

const Reservations = async () => {
  const reservations = await getReservations();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
        My Reservations
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reservations.length === 0 ? (
          <EmptyState />
        ) : (
          reservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Reservations;
"use client";
