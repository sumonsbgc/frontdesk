"use server";

import { api } from "@/api/Api";
import { CacheTags } from "@/enum/CacheTags";

export type Door = {
  id: string;
  name: string;
  lock_id: string;
  battery?: number;
  online?: boolean;
};

type DoorsResponse = {
  data: Door[];
  success: boolean;
};

/**
 * Fetch locks/doors for a listing.
 * Mirrors legacy GET `/remote/list/lock?listing_id=...`.
 */
export const getDoors = async (listingId: string): Promise<Door[]> => {
  if (!listingId) return [];

  const res = await api.get<DoorsResponse>("remote/list/lock", {
    params: { listing_id: listingId },
    next: { tags: [CacheTags.Doors], revalidate: 30 },
  });

  if (!res.success || !res.data) {
    console.error("Failed to fetch doors:", res.error);
    return [];
  }

  return res.data.data ?? [];
};
