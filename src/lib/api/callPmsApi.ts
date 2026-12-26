import "server-only";

import type { ResponseData } from "@/lib/api/type";
import { refreshClientToken } from "@/lib/auth/client-token";
import { callApi } from "./callApi";

const STALE_TOKEN_STATUSES = new Set([401, 403]);

async function retryWithNewToken<TResponse>(
  request: () => Promise<ResponseData<TResponse>>,
): Promise<ResponseData<TResponse>> {
  const first = await request();
  if (first.success || !STALE_TOKEN_STATUSES.has(first.status)) return first;

  await refreshClientToken();
  return request();
}

export function callPmsApi<TResponse, TResult = TResponse>(
  context: string,
  request: () => Promise<ResponseData<TResponse>>,
  transform?: (data: TResponse) => TResult,
  options?: { redirectOnUnauthorized?: boolean },
): Promise<TResult | undefined> {
  return callApi<TResponse, TResult>(context, () => retryWithNewToken(request), transform, options);
}
