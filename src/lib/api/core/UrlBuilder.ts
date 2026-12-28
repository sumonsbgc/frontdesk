import type { UrlConfig } from "./types/config";
import type { QueryParams, QueryValue } from "./types/request";

const DOT_SEGMENT = /^(?:\.|%2e){1,2}$/i;

function trimSlashes(part: string): string {
  return part.replace(/^\/+|\/+$/g, "");
}

function assertNoDotSegments(endpoint: string): void {
  const path = endpoint.replace(/[\t\n\r]/g, "").split(/[?#]/)[0];
  if (path.split(/[\\/]/).some((segment) => DOT_SEGMENT.test(segment))) {
    throw new Error(`Endpoint must not contain relative path segments: ${endpoint}`);
  }
}

function appendParam(search: URLSearchParams, key: string, value: QueryValue): void {
  if (value !== null && value !== undefined) search.append(key, String(value));
}

export class UrlBuilder {
  constructor(private readonly config: UrlConfig) {}

  buildURL(endpoint: string, params: QueryParams = {}): string {
    assertNoDotSegments(endpoint);
    const url = new URL(`${this.root()}/${endpoint.replace(/^\/+/, "")}`);

    for (const [key, value] of Object.entries(params)) {
      if (Array.isArray(value)) {
        const listKey = key.endsWith("[]") ? key : `${key}[]`;
        for (const entry of value) appendParam(url.searchParams, listKey, entry);
      } else {
        appendParam(url.searchParams, key, value as QueryValue);
      }
    }

    return url.toString();
  }

  private root(): string {
    const { baseUrl, prefix = "", version = "" } = this.config;
    const base = typeof baseUrl === "function" ? baseUrl() : baseUrl;
    if (!base) throw new Error("The API base URL is not configured");

    return [base.replace(/\/+$/, ""), trimSlashes(prefix), trimSlashes(version)].filter(Boolean).join("/");
  }
}
