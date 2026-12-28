import "server-only";

import { getGuestToken } from "@/lib/auth/guest-session";
import { serverConfig } from "@/lib/config/config";
import { ApiClient } from "./core/ApiClient";
import { BearerAuth } from "./core/auth/BearerAuth";
import { PLATFORM_HEADERS } from "./platformHeaders";

export const guestApi = new ApiClient({
  baseUrl: () => serverConfig("METRO_API_BASE_URL"),
  prefix: "api",
  version: "v1",
  defaultHeaders: PLATFORM_HEADERS,
  auth: new BearerAuth(getGuestToken),
  retries: 2,
});
