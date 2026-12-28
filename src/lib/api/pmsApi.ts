import "server-only";

import { clientTokenHeaders, refreshClientToken } from "@/lib/auth/client-token";
import { serverConfig } from "@/lib/config/config";
import { ApiClient } from "./core/ApiClient";
import { PLATFORM_HEADERS } from "./platformHeaders";

export const pmsApi = new ApiClient({
  baseUrl: () => serverConfig("METRO_API_BASE_URL"),
  prefix: "api",
  version: "v1",
  defaultHeaders: PLATFORM_HEADERS,
  auth: { headers: clientTokenHeaders, refresh: refreshClientToken, staleStatuses: [401, 403] },
  retries: 2,
});
