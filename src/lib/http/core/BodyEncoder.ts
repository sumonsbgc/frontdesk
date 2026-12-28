import type { HeaderManager } from "./HeaderManager";
import type { TransportBody } from "./types/transport";

const JSON_TYPE = "application/json";
const FORM_TYPE = "application/x-www-form-urlencoded;charset=UTF-8";

export class BodyEncoder {
  encode(body: unknown, headers: HeaderManager): TransportBody | undefined {
    if (body === null || body === undefined) return undefined;

    if (body instanceof FormData) {
      headers.remove("Content-Type");
      return body;
    }
    if (body instanceof URLSearchParams) {
      headers.setDefault("Content-Type", FORM_TYPE);
      return body.toString();
    }
    if (body instanceof Blob) {
      if (body.type) headers.setDefault("Content-Type", body.type);
      return body;
    }
    if (body instanceof ArrayBuffer) return body;

    headers.setDefault("Content-Type", JSON_TYPE);
    return typeof body === "string" ? body : JSON.stringify(body);
  }
}
