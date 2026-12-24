"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { CartKey, CartItem, LineItem } from "@/models/Cart";

/* ── State shape ─────────────────────────────────────────── */

interface CartState {
  confirmationCode: string | null;
  items: Partial<Record<CartKey, CartItem>>;
  serviceItems: LineItem[];
}

interface CartActions {
  addToCart: (key: CartKey, item: CartItem) => void;
  removeFromCart: (key: CartKey) => void;
  resetCart: () => void;
  setConfirmationCode: (code: string) => void;
  addServiceItem: (lineItem: LineItem) => void;
  removeServiceItem: (slug: string) => void;
  toggleServiceItem: (lineItem: LineItem, isChecked: boolean) => void;
}

const initialState: CartState = {
  confirmationCode: null,
  items: {},
  serviceItems: [],
};

/* ── Store ───────────────────────────────────────────────── */

export const useCartStore = create<CartState & CartActions>()(
  persist(
    immer((set) => ({
      ...initialState,

      addToCart: (key, item) =>
        set((state) => {
          state.items[key] = item;
        }),

      removeFromCart: (key) =>
        set((state) => {
          delete state.items[key];
        }),

      resetCart: () => set(() => ({ ...initialState })),

      setConfirmationCode: (code) =>
        set((state) => {
          state.confirmationCode = code;
        }),

      addServiceItem: (lineItem) =>
        set((state) => {
          const exists = state.serviceItems.some(
            (si) => si.slug === lineItem.slug,
          );
          if (!exists) {
            state.serviceItems.push(lineItem);
          }
        }),

      removeServiceItem: (slug) =>
        set((state) => {
          state.serviceItems = state.serviceItems.filter(
            (si) => si.slug !== slug,
          );
        }),

      toggleServiceItem: (lineItem, isChecked) =>
        set((state) => {
          if (isChecked) {
            const exists = state.serviceItems.some(
              (si) => si.slug === lineItem.slug,
            );
            if (!exists) {
              state.serviceItems.push(lineItem);
            }
          } else {
            state.serviceItems = state.serviceItems.filter(
              (si) => si.slug !== lineItem.slug,
            );
          }
        }),
    })),
    {
      name: "frontdesk-cart",
    },
  ),
);

/* ── Selectors (pure functions, not in store) ────────────── */

/**
 * Returns array of taken cart items, excluding security-deposit.
 */
export const selectActiveCartItems = (
  items: Partial<Record<CartKey, CartItem>>,
): Array<{ key: CartKey; item: CartItem }> => {
  return (Object.entries(items) as [CartKey, CartItem][])
    .filter(([key, item]) => item.isTaken && key !== "security-deposit")
    .map(([key, item]) => ({ key, item }));
};

/**
 * Sum of all taken item amounts + service item amounts.
 */
export const selectCartSubtotal = (
  items: Partial<Record<CartKey, CartItem>>,
  serviceItems: LineItem[],
): number => {
  const itemsTotal = selectActiveCartItems(items).reduce(
    (sum, { item }) => sum + item.amount,
    0,
  );
  const servicesTotal = serviceItems.reduce((sum, si) => sum + si.amount, 0);
  return itemsTotal + servicesTotal;
};

/**
 * 15% tax on the subtotal.
 */
export const selectCartTax = (subtotal: number): number => {
  return subtotal * 0.15;
};

/**
 * Grand total = subtotal + tax.
 */
export const selectCartTotal = (subtotal: number, tax: number): number => {
  return subtotal + tax;
};
