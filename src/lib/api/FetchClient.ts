import { HeaderManager } from "./HeaderManager";
import {
  FailureKind,
  FailureResponse,
  HttpClient,
  HttpMethod,
  IURLBuilder,
  RequestOptions,
  ResponseData,
  TokenProvider,
} from "./type";
import { UrlBuilder } from "./URLBuilder";

const METHODS_WITH_BODY: ReadonlySet<HttpMethod> = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const TRANSPORT_STATUS = 0;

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

function looksLikeJson(contentType: string | null, text: string): boolean {
  if (contentType?.includes("json")) return true;
  const first = text.trimStart()[0];
  return first === "{" || first === "[";
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.trim() === "") return null;

  const contentType = response.headers.get("Content-Type");
  if (!looksLikeJson(contentType, text)) return text;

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

function encodeBody(body: unknown, headers: Record<string, string>): BodyInit {
  if (body instanceof FormData) {
    delete headers["Content-Type"];
    return body;
  }
  if (body instanceof URLSearchParams) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    return body;
  }
  if (typeof body === "string") return body;
  return JSON.stringify(body);
}

export class FetchClient implements HttpClient {
  private urlBuilder: IURLBuilder;

  constructor(
    private baseUrl: string,
    private prefix?: string,
    private version?: string,
    private tokenProvider?: TokenProvider,
  ) {
    this.urlBuilder = new UrlBuilder(this.baseUrl, this.prefix, this.version);
  }

  private async buildHeaders(options: RequestOptions): Promise<Record<string, string>> {
    const headers = new HeaderManager(options.headers);
    const wantsToken = this.tokenProvider && options.auth !== false && !headers.getHeaders()["Authorization"];

    if (wantsToken) {
      const token = await this.tokenProvider?.();
      if (token) headers.setAuthToken(token);
    }
    return headers.getHeaders();
  }

  async request<T = unknown>(
    method: HttpMethod,
    url: string,
    body?: unknown,
    options: RequestOptions = {},
  ): Promise<ResponseData<T>> {
    try {
      const headers = await this.buildHeaders(options);
      const init: RequestInit = {
        method,
        headers,
        next: options.next,
        cache: options.cache,
        ...(options.timeout && {
          signal: AbortSignal.timeout(options.timeout),
        }),
      };

      if (body != null && METHODS_WITH_BODY.has(method)) {
        init.body = encodeBody(body, headers);
      }

      const response = await fetch(this.urlBuilder.buildURL(url, options.params), init);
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
}
