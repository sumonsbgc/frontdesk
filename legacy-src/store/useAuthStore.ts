"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

/* ── Types ───────────────────────────────────────────────── */

export type AuthUser = {
  _id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  picture: { Thumbnail: string };
};

interface AuthState {
  email: string;
  user: AuthUser | null;
}

interface AuthActions {
  setEmail: (email: string) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
}

const initialState: AuthState = {
  email: "",
  user: null,
};

/* ── Store ───────────────────────────────────────────────── */

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    immer((set) => ({
      ...initialState,

      setEmail: (email) =>
        set((state) => {
          state.email = email;
        }),

      setUser: (user) =>
        set((state) => {
          state.user = user;
        }),

      logout: () => set(() => ({ ...initialState })),
    })),
    {
      name: "frontdesk-auth",
    },
  ),
);
