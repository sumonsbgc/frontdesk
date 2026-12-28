import type { RequestObserver } from "./types/observer";
import type { ResponseData } from "./types/response";
import type { TransportRequest } from "./types/transport";

const SENSITIVE_HEADER = /authorization|cookie|token|secret|api-?key/i;

function maskedHeaders(headers: Headers): Record<string, string> {
  const masked: Record<string, string> = {};
  headers.forEach((value, key) => {
    masked[key] = SENSITIVE_HEADER.test(key) ? "***" : value;
  });
  return masked;
}

export class ObserverNotifier {
  constructor(private readonly observer?: RequestObserver) {}

  async observe<T>(request: TransportRequest, send: () => Promise<ResponseData<T>>): Promise<ResponseData<T>> {
    if (!this.observer) return send();

    const startedAt = performance.now();
    const response = await send();
    this.notify(this.observer, request, response, performance.now() - startedAt);
    return response;
  }

  private notify(
    observer: RequestObserver,
    request: TransportRequest,
    response: ResponseData,
    durationMs: number,
  ): void {
    try {
      observer({
        method: request.method,
        url: request.url,
        requestHeaders: maskedHeaders(request.headers),
        requestBody: request.body,
        response,
        durationMs,
      });
    } catch (error) {
      console.error("[ApiClient] observer failed", error);
    }
  }
}
