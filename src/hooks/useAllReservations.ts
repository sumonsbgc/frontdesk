"use client";

import { useQuery } from "@tanstack/react-query";
import { api2 } from "@/api/Api";
import type { Reservation } from "@/models/Reservation";

type AllReservationsResponse = {
  data: Reservation[];
  status: number;
  success: boolean;
};

type UseAllReservationsOptions = {
  email?: string;
  enabled?: boolean;
};

export const useAllReservations = ({
  email,
  enabled = true,
}: UseAllReservationsOptions) => {
  const query = useQuery({
    queryKey: ["all-reservations", email],
    queryFn: async (): Promise<Reservation[]> => {
      const params: Record<string, string | number> = {
        pms_slug: "guesty",
        limit: 10,
        skip: 0,
      };

      if (email) {
        params.email = email;
      }

      const res = await api2.get<AllReservationsResponse>(
        "get/all/reservation",
        { params },
      );

      if (!res.success || !res.data) {
        throw new Error(res.error ?? "Failed to fetch reservations");
      }

      return res.data.data;
    },
    enabled: enabled && !!email,
  });

  return {
    reservations: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
