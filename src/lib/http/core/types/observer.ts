import type { HttpMethod } from "./request";
import type { ResponseData } from "./response";

export interface RequestRecord {
  method: HttpMethod;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody: unknown;
  response: ResponseData;
  durationMs: number;
}

export type RequestObserver = (record: RequestRecord) => void;
