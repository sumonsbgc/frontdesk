export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryValue = string | number | boolean | null | undefined;

export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

export type ResponseType = "json" | "text" | "blob" | "arrayBuffer";

export interface CacheOptions {
  cache?: RequestCache;
  next?: { revalidate?: number | false; tags?: string[] };
}

export interface RequestOptions extends CacheOptions {
  headers?: Record<string, string>;
  params?: QueryParams;
  timeout?: number;
  retries?: number;
  auth?: boolean;
  signal?: AbortSignal;
  responseType?: ResponseType;
  onUploadProgress?: (percent: number) => void;
}
