import { BodyEncoder } from "./BodyEncoder";
import { HeaderManager } from "./HeaderManager";
import type { AuthStrategy } from "./types/auth";
import type { ApiClientConfig } from "./types/config";
import type { HttpMethod, RequestOptions } from "./types/request";
import type { TransportRequest } from "./types/transport";
import { UrlBuilder } from "./UrlBuilder";

export class RequestFactory {
  private readonly urlBuilder: UrlBuilder;
  private readonly bodyEncoder = new BodyEncoder();

  constructor(private readonly config: ApiClientConfig) {
    this.urlBuilder = new UrlBuilder(config);
  }

  async create(
    method: HttpMethod,
    endpoint: string,
    body: unknown,
    options: RequestOptions,
    auth: AuthStrategy | undefined,
  ): Promise<TransportRequest> {
    const url = this.urlBuilder.buildURL(endpoint, options.params);
    const headers = new HeaderManager(this.config.defaultHeaders, options.headers);
    const encodedBody = this.bodyEncoder.encode(body, headers);
    if (auth) headers.merge(await auth.headers());

    return {
      method,
      url,
      headers: headers.getHeaders(),
      body: encodedBody,
      cache: options.cache,
      next: options.next,
      onUploadProgress: options.onUploadProgress,
    };
  }
}
