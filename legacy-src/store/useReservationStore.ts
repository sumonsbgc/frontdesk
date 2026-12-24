"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { InvoiceItem, Reservation } from "@/models/Reservation";

/* ── State shape ─────────────────────────────────────────── */

interface ReservationState {
  reservation: Reservation | null;
  isLoading: boolean;
  activeConfirmationCode: string | null;
}

interface ReservationActions {
  setReservation: (reservation: Reservation) => void;
  setLoading: (loading: boolean) => void;
  clearReservation: () => void;
  setActiveCode: (code: string) => void;
}

const initialState: ReservationState = {
  reservation: null,
  isLoading: false,
  activeConfirmationCode: null,
};

/* ── Store ───────────────────────────────────────────────── */

export const useReservationStore = create<
  ReservationState & ReservationActions
>()(
  persist(
    immer((set) => ({
      ...initialState,

      setReservation: (reservation) =>
        set((state) => {
          state.reservation = reservation;
        }),

      setLoading: (loading) =>
        set((state) => {
          state.isLoading = loading;
        }),

      clearReservation: () => set(() => ({ ...initialState })),

      setActiveCode: (code) =>
        set((state) => {
          state.activeConfirmationCode = code;
        }),
    })),
    {
      name: "frontdesk-reservation",
    },
  ),
);

/* ── Selectors ───────────────────────────────────────────── */

/**
 * Find the security deposit invoice item from the reservation.
 */
export const selectSecurityDeposit = (
  reservation: Reservation | null,
): InvoiceItem | undefined => {
  if (!reservation?.invoiceItems) return undefined;
  return reservation.invoiceItems.find(
    (item) =>
      item.normalType === "security_deposit" ||
      item.title?.toLowerCase().includes("security deposit"),
  );
};
