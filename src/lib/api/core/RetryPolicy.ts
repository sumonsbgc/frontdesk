import type { HttpMethod } from "./types/request";
import type { FailureResponse } from "./types/response";

const RETRYABLE_STATUSES: ReadonlySet<number> = new Set([429, 502, 503, 504]);
const BASE_DELAY_MS = 300;
const MAX_DELAY_MS = 5_000;

function isTransient(failure: FailureResponse): boolean {
  return failure.kind === "network" || (failure.kind === "http" && RETRYABLE_STATUSES.has(failure.status));
}

function retryAfterMs(headers: Headers): number | null {
  const value = headers.get("Retry-After");
  if (!value) return null;

  const seconds = Number(value);
  const delay = Number.isNaN(seconds) ? Date.parse(value) - Date.now() : seconds * 1000;
  return Number.isNaN(delay) ? null : Math.max(0, delay);
}

function backoffMs(attempt: number): number {
  const ceiling = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return ceiling / 2 + Math.random() * (ceiling / 2);
}

export class RetryPolicy {
  constructor(private readonly defaultRetries: number = 0) {}

  retriesFor(method: HttpMethod, requested?: number): number {
    return requested ?? (method === "GET" ? this.defaultRetries : 0);
  }

  delayBeforeRetry(failure: FailureResponse, attempt: number): number | null {
    if (!isTransient(failure)) return null;

    const requested = retryAfterMs(failure.headers);
    if (requested === null) return backoffMs(attempt);
    return requested <= MAX_DELAY_MS ? requested : null;
  }
}
