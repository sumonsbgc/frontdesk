import "server-only";

import { cache } from "react";
import { callPmsApi } from "@/lib/http/callPmsApi";
import { pmsApi } from "@/lib/http/pmsApi";
import type { PmsEnvelope } from "@/lib/http/types";
import { serverConfig } from "@/lib/config/config";
import type { ApiAddOn, ApiInvoiceItemOptions } from "../types";

function absolute(path: string | null): string | null {
  if (!path) return null;
  return new URL(path, serverConfig("METRO_API_BASE_URL")).toString();
}

export const getAddOns = cache(async (): Promise<ApiAddOn[]> => {
  const { data } = await callPmsApi(
    "getAddOns",
    pmsApi.get<PmsEnvelope<ApiInvoiceItemOptions>>("invoice-items/options"),
  );
  return data.addOns.map((addOn) => ({
    ...addOn,
    imageUrl: absolute(addOn.imageUrl),
    items: addOn.items.map((item) => ({ ...item, imageUrl: absolute(item.imageUrl) })),
  }));
});
