import "server-only";

import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { serverConfig } from "@/lib/config/config";

const RENEW_BEFORE_EXPIRY_MS = 60_000;
const FRONTDESK_SCOPE = "frontdesk:auth invoice-items:read folio:write payments:read payments:write listings:read";

type ClientToken = { value: string; expiresAt: number };
type TokenResponse = { access_token: string; expires_in: number };

let cached: ClientToken | null = null;
let pending: Promise<ClientToken> | null = null;

const isFresh = (token: ClientToken | null): token is ClientToken =>
  !!token && token.expiresAt - RENEW_BEFORE_EXPIRY_MS > Date.now();

async function requestToken(): Promise<ClientToken> {
  const url = `${serverConfig("PMS_API_BASE_URL").replace(/\/+$/, "")}/api/v1/auth/client-token`;
  const response = await fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: serverConfig("PMS_CLIENT_ID"),
      client_secret: serverConfig("PMS_CLIENT_SECRET"),
      scope: FRONTDESK_SCOPE,
    }),
  }).catch((cause: unknown) => {
    throw new AppError(ErrorCode.NETWORK_ERROR, "We couldn't reach the frontdesk. Try again in a moment.", { cause });
  });

  const body = (await response.json().catch(() => null)) as TokenResponse | null;
  if (!response.ok || !body?.access_token) {
    throw new AppError(ErrorCode.SERVICE_UNAVAILABLE, "The frontdesk is briefly unavailable. Try again in a few minutes.", {
      status: response.status,
    });
  }

  return { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
}

export async function getClientToken(): Promise<string> {
  if (isFresh(cached)) return cached.value;
  pending ??= requestToken().finally(() => {
    pending = null;
  });
  cached = await pending;
  return cached.value;
}

export function forgetClientToken(): void {
  cached = null;
}
