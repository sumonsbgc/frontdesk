import "server-only";

import { getGuestToken } from "@/lib/auth/guest-session";
import { serverConfig } from "@/lib/config/config";
import { UrlBuilder } from "./URLBuilder";

const urls = () => new UrlBuilder(serverConfig("METRO_API_BASE_URL"), "api", "v1");

export async function downloadAsGuest(
  endpoint: string,
): Promise<{ ok: true; bytes: ArrayBuffer } | { ok: false; status: number }> {
  const token = await getGuestToken();
  try {
    const response = await fetch(urls().buildURL(endpoint), {
      cache: "no-store",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.ok ? { ok: true, bytes: await response.arrayBuffer() } : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
