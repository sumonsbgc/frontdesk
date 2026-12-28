import type { HttpTransport, TransportBody, TransportRequest, TransportResponse } from "../types/transport";

interface UploadProgress {
  loaded: number;
  total?: number;
}

interface AxiosRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  data?: TransportBody;
  signal?: AbortSignal;
  responseType: "arraybuffer";
  validateStatus: () => boolean;
  transformRequest: (data: unknown) => unknown;
  onUploadProgress?: (event: UploadProgress) => void;
}

interface AxiosResult {
  status: number;
  statusText: string;
  headers: object;
  data: ArrayBuffer | Uint8Array | null | undefined;
}

export interface AxiosLike {
  request(config: AxiosRequest): Promise<AxiosResult>;
}

function toHeaders(source: object): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(source)) {
    if (value === null || value === undefined) continue;
    for (const entry of Array.isArray(value) ? value : [value]) headers.append(key, String(entry));
  }
  return headers;
}

function toArrayBuffer(data: AxiosResult["data"]): ArrayBuffer {
  return data ? new Uint8Array(data).buffer : new ArrayBuffer(0);
}

function toPercentListener(onProgress: (percent: number) => void): (event: UploadProgress) => void {
  return ({ loaded, total }) => {
    if (total) onProgress(Math.round((loaded / total) * 100));
  };
}

export class AxiosTransport implements HttpTransport {
  constructor(private readonly axios: AxiosLike) {}

  async send(request: TransportRequest): Promise<TransportResponse> {
    const response = await this.axios.request({
      method: request.method,
      url: request.url,
      headers: Object.fromEntries(request.headers),
      data: request.body,
      signal: request.signal,
      responseType: "arraybuffer",
      validateStatus: () => true,
      transformRequest: (data) => data,
      ...(request.onUploadProgress && { onUploadProgress: toPercentListener(request.onUploadProgress) }),
    });

    return {
      status: response.status,
      statusText: response.statusText,
      headers: toHeaders(response.headers),
      body: toArrayBuffer(response.data),
    };
  }
}
