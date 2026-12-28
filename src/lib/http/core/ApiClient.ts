import { RequestExecutor } from "./RequestExecutor";
import { RequestFactory } from "./RequestFactory";
import type { AuthStrategy } from "./types/auth";
import type { ApiClientConfig } from "./types/config";
import type { HttpMethod, RequestOptions } from "./types/request";
import type { ResponseData } from "./types/response";

const DEFAULT_STALE_STATUSES: readonly number[] = [401];

function hasOwnAuthorization(options: RequestOptions): boolean {
  return Object.keys(options.headers ?? {}).some((key) => key.toLowerCase() === "authorization");
}

export class ApiClient {
  private readonly requests: RequestFactory;
  private readonly executor: RequestExecutor;

  constructor(private readonly config: ApiClientConfig) {
    this.requests = new RequestFactory(config);
    this.executor = new RequestExecutor(config);
  }

  public get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.request<T>("GET", endpoint, undefined, options);
  }

  public post<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.request<T>("POST", endpoint, body, options);
  }

  public put<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.request<T>("PUT", endpoint, body, options);
  }

  public patch<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.request<T>("PATCH", endpoint, body, options);
  }

  public delete<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.request<T>("DELETE", endpoint, body, options);
  }

  public download(
    endpoint: string,
    options?: Omit<RequestOptions, "responseType">,
  ): Promise<ResponseData<ArrayBuffer>> {
    return this.request<ArrayBuffer>("GET", endpoint, undefined, { ...options, responseType: "arrayBuffer" });
  }

  private async request<T>(
    method: HttpMethod,
    endpoint: string,
    body: unknown,
    options: RequestOptions = {},
  ): Promise<ResponseData<T>> {
    const auth = this.authFor(options);
    const send = async () =>
      this.executor.execute<T>(await this.requests.create(method, endpoint, body, options, auth), options);

    const response = await send();
    if (!auth?.refresh || !this.isStale(response, auth)) return response;

    await auth.refresh();
    return send();
  }

  private authFor(options: RequestOptions): AuthStrategy | undefined {
    return options.auth === false || hasOwnAuthorization(options) ? undefined : this.config.auth;
  }

  private isStale(response: ResponseData, auth: AuthStrategy): boolean {
    return !response.success && (auth.staleStatuses ?? DEFAULT_STALE_STATUSES).includes(response.status);
  }
}
