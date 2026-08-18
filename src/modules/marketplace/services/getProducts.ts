"use server";

import { api } from "@/api/Api";
import { CacheTags } from "@/enum/CacheTags";

export type MarketProduct = {
  id: string;
  name: string;
  description?: string;
  price: number;
  images?: string[];
  category?: string;
  in_stock?: boolean;
};

type ProductsResponse = {
  data: MarketProduct[];
  success: boolean;
};

/**
 * Fetch marketplace products.
 * Mirrors legacy GET `/market/products`.
 */
export const getProducts = async (params: {
  listingId?: string;
  reservationId?: string;
  q?: string;
} = {}): Promise<MarketProduct[]> => {
  const query: Record<string, string> = {};
  if (params.listingId) query.listing_id = params.listingId;
  if (params.reservationId) query.reservation_id = params.reservationId;
  if (params.q) query.q = params.q;

  const res = await api.get<ProductsResponse>("market/products", {
    params: query,
    next: { tags: [CacheTags.Marketplace], revalidate: 300 },
  });

  if (!res.success || !res.data) {
    console.error("Failed to fetch products:", res.error);
    return [];
  }

  return res.data.data ?? [];
};
