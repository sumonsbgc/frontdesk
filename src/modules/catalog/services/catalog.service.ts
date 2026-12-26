import "server-only";

import { cache } from "react";
import { apiV1 } from "@/lib/api/Api";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { envelope } from "@/lib/api/envelope";
import { clientTokenHeaders } from "@/lib/auth/client-token";
import type { PmsEnvelope } from "@/lib/api/type";
import { serverConfig } from "@/lib/config/config";
import type { ApiAddOn, ApiInvoiceItemOptions } from "../types";

function absolute(path: string | null): string | null {
  if (!path) return null;
  return new URL(path, serverConfig("METRO_API_BASE_URL")).toString();
}

export const getAddOns = cache(async (): Promise<ApiAddOn[]> => {
  const { data } = await envelope(
    callPmsApi("getAddOns", async () =>
      apiV1.get<PmsEnvelope<ApiInvoiceItemOptions>>("invoice-items/options", { headers: await clientTokenHeaders() }),
    ),
  );
  return data.addOns.map((addOn) => ({
    ...addOn,
    imageUrl: absolute(addOn.imageUrl),
    items: addOn.items.map((item) => ({ ...item, imageUrl: absolute(item.imageUrl) })),
  }));
});
