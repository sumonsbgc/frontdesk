import { createHmac, timingSafeEqual } from "node:crypto";

const DEV_SESSION_SECRET = "dev-secret-change-me";

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (value && value !== DEV_SESSION_SECRET) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to a strong, unique value in production.");
  }
  return DEV_SESSION_SECRET;
}

function sign(body: string): string {
  return createHmac("sha256", secret()).update(body).digest("base64url");
}

export function seal<T extends object>(payload: T, expiresAt: number): string {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: expiresAt })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function unseal<T extends object>(raw: string | undefined): (T & { exp: number }) | null {
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot === -1) return null;

  const body = raw.slice(0, dot);
  const given = Buffer.from(raw.slice(dot + 1));
  const expected = Buffer.from(sign(body));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T & { exp: number };
    return typeof payload.exp === "number" && payload.exp > nowInSeconds() ? payload : null;
  } catch {
    return null;
  }
}

export function nowInSeconds(): number {
  return Math.floor(Date.now() / 1000);
}
