export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ClientType = "fetch" | "axios";

export type TokenProvider = () => Promise<string | null | undefined>;

export interface RequestOptions extends Pick<RequestInit, "next" | "cache"> {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
  auth?: boolean;
}

export type FailureKind = "http" | "network" | "timeout" | "invalid-response";

export interface SuccessResponse<T> {
  success: true;
  status: number;
  data: T | null;
}

export interface FailureResponse {
  success: false;
  kind: FailureKind;
  status: number;
  data: unknown;
  error: string;
}

export type ResponseData<T = unknown> = SuccessResponse<T> | FailureResponse;

export interface HttpClient {
  request<T = unknown>(
    method: HttpMethod,
    url: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<ResponseData<T>>;
}

export interface IHeaderManager {
  getHeaders(): Record<string, string>;
  setHeader(key: string, value: string): void;
  setAuthToken(token: string): void;
  removeHeader(key: string): void;
}

export interface IURLBuilder {
  buildURL(endpoint: string, params?: Record<string, string | number | boolean>): string;
}

export interface PmsEnvelope<T> {
  status: boolean;
  message: string;
  data: T;
}
