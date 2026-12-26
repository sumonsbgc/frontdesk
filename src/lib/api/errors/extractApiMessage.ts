type JsonObject = Record<string, unknown>;

const MESSAGE_KEYS = ["message", "error", "msg", "detail"] as const;

const AGGREGATED_SUFFIX = /\s*\(and \d+ more errors?\)\s*$/i;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstText(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = firstText(entry);
      if (text) return text;
    }
    return undefined;
  }
  if (isObject(value)) {
    for (const entry of Object.values(value)) {
      const text = firstText(entry);
      if (text) return text;
    }
  }
  return undefined;
}

function firstFieldError(body: JsonObject): string | undefined {
  return firstText(body.errors) ?? firstText(body.validation_errors);
}

function topLevelMessage(body: JsonObject): string | undefined {
  for (const key of MESSAGE_KEYS) {
    const value = body[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

function looksLikeMarkup(text: string): boolean {
  return /^\s*</.test(text);
}

export function extractApiMessage(body: unknown): string | undefined {
  if (typeof body === "string") {
    const text = body.trim();
    return text && !looksLikeMarkup(text) && text.length <= 300 ? text : undefined;
  }
  if (!isObject(body)) return undefined;

  const fieldError = firstFieldError(body);
  if (fieldError) return fieldError;

  const message = topLevelMessage(body);
  if (message) return message.replace(AGGREGATED_SUFFIX, "");

  return isObject(body.data) ? extractApiMessage(body.data) : undefined;
}
