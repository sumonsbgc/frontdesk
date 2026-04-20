"use client";

import { Building2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useAllReservations } from "@/hooks/useAllReservations";
import { ReservationCard } from "./ReservationCard";

/* ── Skeleton ────────────────────────────────────────────── */

const CardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
    <div className="w-full h-52 skeleton" />
    <div className="p-5 space-y-3">
      <div className="h-5 w-3/4 skeleton rounded-lg" />
      <div className="h-4 w-1/2 skeleton rounded-lg" />
      <div className="h-4 w-2/3 skeleton rounded-lg" />
      <div className="h-4 w-1/3 skeleton rounded-lg" />
      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
        <div className="h-6 w-20 skeleton rounded-lg" />
        <div className="h-10 w-28 skeleton rounded-full" />
      </div>
    </div>
  </div>
);

/* ── Empty state ─────────────────────────────────────────── */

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

/* ── Main ────────────────────────────────────────────────── */

const Reservations = () => {
  const email = useAuthStore((s) => s.email);
  const { reservations, isLoading, error } = useAllReservations({
    email,
    enabled: !!email,
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
        My Reservations
      </h1>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
          Failed to load reservations. Please try again.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : reservations.length === 0 ? (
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
