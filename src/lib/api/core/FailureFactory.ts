import type { FailureKind, FailureResponse } from "./types/response";
import type { TransportResponse } from "./types/transport";

const TRANSPORT_STATUS = 0;
const RAW_BODY_LIMIT = 500;

function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause instanceof Error ? error.cause.message : "";
  return cause ? `${error.message} (${cause})` : error.message;
}

export class FailureFactory {
  http(response: TransportResponse, data: unknown): FailureResponse {
    return {
      success: false,
      kind: "http",
      status: response.status,
      headers: response.headers,
      data,
      error: `HTTP ${response.status}: ${response.statusText}`,
    };
  }

  invalidResponse(response: TransportResponse, rawBody: string): FailureResponse {
    return {
      success: false,
      kind: "invalid-response",
      status: response.status,
      headers: response.headers,
      data: rawBody.slice(0, RAW_BODY_LIMIT),
      error: `Response body is not valid JSON (HTTP ${response.status})`,
    };
  }

  timeout(error: unknown): FailureResponse {
    return this.transport("timeout", error);
  }

  network(error: unknown): FailureResponse {
    return this.transport("network", error);
  }

  private transport(kind: FailureKind, error: unknown): FailureResponse {
    return {
      success: false,
      kind,
      status: TRANSPORT_STATUS,
      headers: new Headers(),
      data: null,
      error: describe(error),
    };
  }
}
