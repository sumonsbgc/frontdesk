"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/Api";
import type { IAddon } from "@/models/Addon";
import type { AddonRes } from "@/modules/shared/services/type";
import { getTransformAddons } from "@/modules/shared/services/transformAddon";

type AddonApiResponse = {
  data: AddonRes[];
  status: number;
  success: boolean;
};

type UseAddonsOptions = {
  enabled?: boolean;
};

export const useAddons = ({ enabled = true }: UseAddonsOptions = {}) => {
  const query = useQuery({
    queryKey: ["addons"],
    queryFn: async (): Promise<Map<string, IAddon>> => {
      const res = await api.get<AddonApiResponse>("form-settings");

      if (!res.success || !res.data) {
        throw new Error(res.error ?? "Failed to fetch addons");
      }

      const { mainAddons } = getTransformAddons(res.data.data);
      return mainAddons;
    },
    enabled,
  });

  return {
    addons: query.data ?? new Map<string, IAddon>(),
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
