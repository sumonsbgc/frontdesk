export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type TokenProvider = () => Promise<string | null | undefined>;

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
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

export interface PmsEnvelope<T> {
  status: boolean;
  message: string;
  data: T;
}
