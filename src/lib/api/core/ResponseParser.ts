import type { FailureFactory } from "./FailureFactory";
import type { ResponseType } from "./types/request";
import type { ResponseData, SuccessResponse } from "./types/response";
import type { TransportResponse } from "./types/transport";

function isOk(status: number): boolean {
  return status >= 200 && status < 300;
}

function parseJson(text: string): { valid: true; value: unknown } | { valid: false } {
  try {
    return { valid: true, value: JSON.parse(text) };
  } catch {
    return { valid: false };
  }
}

export class ResponseParser {
  constructor(private readonly failures: FailureFactory) {}

  parse<T>(response: TransportResponse, responseType: ResponseType = "json"): ResponseData<T> {
    if (!isOk(response.status)) return this.failures.http(response, this.errorBody(response));
    if (response.body.byteLength === 0) return this.success<T>(response, null);

    switch (responseType) {
      case "arrayBuffer":
        return this.success<T>(response, response.body);
      case "blob":
        return this.success<T>(
          response,
          new Blob([response.body], { type: response.headers.get("Content-Type") ?? "" }),
        );
      case "text":
        return this.success<T>(response, this.text(response));
      case "json":
        return this.json<T>(response);
    }
  }

  private json<T>(response: TransportResponse): ResponseData<T> {
    const text = this.text(response);
    if (text.trim() === "") return this.success<T>(response, null);

    const parsed = parseJson(text);
    return parsed.valid ? this.success<T>(response, parsed.value) : this.failures.invalidResponse(response, text);
  }

  private errorBody(response: TransportResponse): unknown {
    const text = this.text(response);
    if (text.trim() === "") return null;

    const parsed = parseJson(text);
    return parsed.valid ? parsed.value : text;
  }

  private text(response: TransportResponse): string {
    return new TextDecoder().decode(response.body);
  }

  private success<T>(response: TransportResponse, data: unknown): SuccessResponse<T> {
    return { success: true, status: response.status, headers: response.headers, data: data as T | null };
  }
}
