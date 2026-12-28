import type { AuthStrategy } from "./auth";
import type { RequestObserver } from "./observer";
import type { HttpTransport } from "./transport";

export interface UrlConfig {
  baseUrl: string | (() => string);
  prefix?: string;
  version?: string;
}

export interface ApiClientConfig extends UrlConfig {
  transport?: HttpTransport;
  auth?: AuthStrategy;
  defaultHeaders?: Record<string, string>;
  timeout?: number;
  retries?: number;
  observer?: RequestObserver;
}
