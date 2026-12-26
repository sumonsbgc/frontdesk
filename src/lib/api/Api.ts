import "server-only";

import { getGuestToken } from "@/lib/auth/guest-session";
import { serverConfig } from "@/lib/config/config";
import { HttpClientFactory } from "./HttpClientFactory";
import type { ClientType, HttpClient, RequestOptions, ResponseData, TokenProvider } from "./type";

export class Api {
  private static instances: Map<string, Api> = new Map();
  private readonly client: HttpClient;

  private constructor(
    baseUrl: string,
    prefix?: string,
    version?: string,
    clientType: ClientType = "fetch",
    tokenProvider?: TokenProvider,
  ) {
    this.client = HttpClientFactory.create(clientType, baseUrl, prefix, version, tokenProvider);
  }

  public static getInstance(
    baseUrl: string,
    prefix?: string,
    version?: string,
    clientType: ClientType = "fetch",
    tokenProvider?: TokenProvider,
  ): Api {
    const key = `${clientType}-${baseUrl}-${prefix ?? ""}-${version ?? ""}`;
    if (!Api.instances.has(key)) {
      Api.instances.set(key, new Api(baseUrl, prefix, version, clientType, tokenProvider));
    }
    return Api.instances.get(key)!;
  }

  public get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>("GET", endpoint, undefined, options);
  }

  public post<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>("POST", endpoint, body, options);
  }

  public put<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>("PUT", endpoint, body, options);
  }

  public delete<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>("DELETE", endpoint, body, options);
  }

  public patch<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ResponseData<T>> {
    return this.client.request<T>("PATCH", endpoint, body, options);
  }
}

export const apiV1 = Api.getInstance(serverConfig("METRO_API_BASE_URL"), "api", "v1", "fetch", getGuestToken);
