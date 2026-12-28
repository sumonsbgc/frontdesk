export type FailureKind = "http" | "network" | "timeout" | "invalid-response";

export interface SuccessResponse<T> {
  success: true;
  status: number;
  headers: Headers;
  data: T | null;
}

export interface FailureResponse {
  success: false;
  kind: FailureKind;
  status: number;
  headers: Headers;
  data: unknown;
  error: string;
}

export type ResponseData<T = unknown> = SuccessResponse<T> | FailureResponse;
