import type {
  FailureKind,
  FailureResponse,
  HttpMethod,
  RequestOptions,
  ResponseData,
  TokenProvider,
} from "./type";

const METHODS_WITH_BODY: ReadonlySet<HttpMethod> = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const TRANSPORT_STATUS = 0;
const DEFAULT_TIMEOUT_MS = 20_000;

class InvalidResponseError extends Error {
  constructor(
    readonly status: number,
    readonly rawBody: string,
  ) {
    super(`Response body is not valid JSON (HTTP ${status})`);
    this.name = "InvalidResponseError";
  }
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.trim() === "") return null;

  const looksLikeJson =
    response.headers.get("Content-Type")?.includes("json") || ["{", "["].includes(text.trimStart()[0]);
  if (!looksLikeJson) return text;

  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidResponseError(response.status, text);
  }
}

function transportFailure(error: unknown): FailureResponse {
  if (error instanceof InvalidResponseError) {
    return {
      success: false,
      kind: "invalid-response",
      status: error.status,
      data: error.rawBody.slice(0, 500),
      error: error.message,
    };
  }

  const kind: FailureKind = isTimeout(error) ? "timeout" : "network";
  return {
    success: false,
    kind,
    status: TRANSPORT_STATUS,
    data: null,
    error: error instanceof Error ? error.message : String(error),
  };
}

export class FetchClient {
  constructor(
    private readonly baseUrl: () => string,
    private readonly tokenProvider: TokenProvider,
  ) {}

  private buildUrl(endpoint: string, params?: RequestOptions["params"]): string {
    const base = this.baseUrl().replace(/\/+$/, "");
    const url = new URL(`${base}/api/v1/${endpoint.replace(/^\/+/, "")}`);
    for (const [key, value] of Object.entries(params ?? {})) {
      url.searchParams.append(key, String(value));
    }
    return url.toString();
  }

  private async buildHeaders(options: RequestOptions): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...options.headers,
    };
    const token = await this.tokenProvider();
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }

  async request<T>(
    method: HttpMethod,
    endpoint: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ResponseData<T>> {
    try {
      const init: RequestInit = {
        method,
        headers: await this.buildHeaders(options),
        cache: "no-store",
        signal: AbortSignal.timeout(options.timeout ?? DEFAULT_TIMEOUT_MS),
      };
      if (body != null && METHODS_WITH_BODY.has(method)) {
        init.body = JSON.stringify(body);
      }

      const response = await fetch(this.buildUrl(endpoint, options.params), init);
      const data = await readBody(response);

      if (!response.ok) {
        return {
          success: false,
          kind: "http",
          status: response.status,
          data,
          error: `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return { success: true, status: response.status, data: data as T };
    } catch (error) {
      return transportFailure(error);
    }
  }

  get<T>(endpoint: string, options?: RequestOptions) {
    return this.request<T>("GET", endpoint, undefined, options);
  }

  post<T>(endpoint: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>("POST", endpoint, body, options);
  }
}
