import type { CacheOptions, HttpMethod } from "./request";

export type TransportBody = string | FormData | Blob | ArrayBuffer;

export interface TransportRequest extends CacheOptions {
  method: HttpMethod;
  url: string;
  headers: Headers;
  body?: TransportBody;
  signal?: AbortSignal;
  onUploadProgress?: (percent: number) => void;
}

export interface TransportResponse {
  status: number;
  statusText: string;
  headers: Headers;
  body: ArrayBuffer;
}

export interface HttpTransport {
  send(request: TransportRequest): Promise<TransportResponse>;
}
