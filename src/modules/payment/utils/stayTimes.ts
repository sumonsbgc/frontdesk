const FALLBACK_TIME_ZONE = "America/Phoenix";

export function dueLabel(iso: string, timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZone ?? FALLBACK_TIME_ZONE,
  }).format(new Date(iso));
}

export function heldUntil(iso: string, timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZone ?? FALLBACK_TIME_ZONE,
  }).format(new Date(iso));
}
