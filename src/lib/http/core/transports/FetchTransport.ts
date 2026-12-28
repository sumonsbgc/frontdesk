import type { CacheOptions } from "../types/request";
import type { HttpTransport, TransportRequest, TransportResponse } from "../types/transport";

export class FetchTransport implements HttpTransport {
  async send({ method, url, headers, body, signal, cache, next }: TransportRequest): Promise<TransportResponse> {
    const init: RequestInit & CacheOptions = { method, headers, body, signal, cache, next };
    const response = await fetch(url, init);

    return {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      body: await response.arrayBuffer(),
    };
  }
}
