"use client";

import { useQuery } from "@tanstack/react-query";
import { api2 } from "@/api/Api";
import type { Reservation } from "@/models/Reservation";
import { useReservationStore } from "@/store/useReservationStore";
import { useEffect } from "react";

type ReservationResponse = {
  data: Reservation;
  status: number;
  success: boolean;
};

type UseReservationOptions = {
  email?: string;
  confirmationCode?: string;
  enabled?: boolean;
};

export const useReservation = ({
  email,
  confirmationCode,
  enabled = true,
}: UseReservationOptions) => {
  const setReservation = useReservationStore((s) => s.setReservation);

  const query = useQuery({
    queryKey: ["reservation", email, confirmationCode],
    queryFn: async (): Promise<Reservation | null> => {
      const params: Record<string, string> = { pms_slug: "guesty" };

      if (confirmationCode) {
        params.confirmation_code = confirmationCode;
      } else if (email) {
        params.email = email;
      }

      const res = await api2.get<ReservationResponse>("get/reservation", {
        params,
      });

      if (!res.success || !res.data) {
        throw new Error(res.error ?? "Failed to fetch reservation");
      }

      return res.data.data;
    },
    enabled: enabled && !!(email || confirmationCode),
  });

  useEffect(() => {
    if (query.data) {
      setReservation(query.data);
    }
  }, [query.data, setReservation]);

  return {
    reservation: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
