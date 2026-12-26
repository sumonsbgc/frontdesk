import { FetchClient } from "./FetchClient";
import type { ClientType, HttpClient, TokenProvider } from "./type";

export class HttpClientFactory {
  static create(
    type: ClientType,
    baseUrl: string,
    prefix?: string,
    version?: string,
    tokenProvider?: TokenProvider,
  ): HttpClient {
    switch (type) {
      case "axios":
      case "fetch":
      default:
        return new FetchClient(baseUrl, prefix, version, tokenProvider);
    }
  }
}
