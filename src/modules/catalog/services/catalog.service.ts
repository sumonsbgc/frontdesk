import "server-only";

import { cache } from "react";
import { callAsApp, pmsAsApp } from "@/lib/api/pms";
import type { PmsEnvelope } from "@/lib/api/type";
import { serverConfig } from "@/lib/config/config";
import type { ApiAddOn, ApiInvoiceItemOptions } from "../types";

function absolute(path: string | null): string | null {
  if (!path) return null;
  return new URL(path, serverConfig("PMS_API_BASE_URL")).toString();
}

export const getAddOns = cache(async (): Promise<ApiAddOn[]> => {
  const { data } = await callAsApp("getAddOns", () => pmsAsApp.get<PmsEnvelope<ApiInvoiceItemOptions>>("invoice-items/options"));
  return data.addOns.map((addOn) => ({
    ...addOn,
    imageUrl: absolute(addOn.imageUrl),
    items: addOn.items.map((item) => ({ ...item, imageUrl: absolute(item.imageUrl) })),
  }));
});
