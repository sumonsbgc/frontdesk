export type Tone = "done" | "warn" | "muted" | "brand";

export function humanize(value: string | null | undefined): string | null {
  if (!value) return null;
  const words = value.replace(/[_/]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : null;
}

export function dateTime(iso: string | null | undefined, timeZone: string | null | undefined): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZone ?? undefined,
  }).format(new Date(iso));
}

export function longDay(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

const PAYMENT_STATES: Record<string, { label: string; tone: Tone }> = {
  SUCCEEDED: { label: "Paid", tone: "done" },
  PENDING: { label: "Processing", tone: "warn" },
  CANCELLED: { label: "Cancelled", tone: "muted" },
  FAILED: { label: "Failed", tone: "brand" },
};

export function paymentState(status: string, refundState: string): { label: string; tone: Tone } {
  if (refundState === "FULL") return { label: "Refunded", tone: "muted" };
  if (refundState === "PARTIAL") return { label: "Partly refunded", tone: "warn" };
  const upper = status.toUpperCase();
  if (upper.includes("HOLD") || upper.includes("AUTHORIZED")) return { label: "On hold", tone: "warn" };
  return PAYMENT_STATES[upper] ?? { label: humanize(status) ?? status, tone: "muted" };
}

export function paymentKind(kind: string): string {
  if (kind === "payment") return "Payment";
  if (kind.includes("deposit")) return "Security deposit";
  return humanize(kind) ?? "Payment";
}

const STATUS_TONES: Record<string, Tone> = {
  confirmed: "done",
  checked_in: "done",
  checked_out: "muted",
  inquiry: "warn",
  reserved: "warn",
  awaiting_payment: "warn",
  canceled: "brand",
  cancelled: "brand",
  declined: "brand",
};

export function reservationTone(status: string): Tone {
  return STATUS_TONES[status.toLowerCase()] ?? "muted";
}

export const TONE_CLASSES: Record<Tone, string> = {
  done: "bg-done-soft text-done",
  warn: "bg-warn-soft text-warn",
  muted: "bg-paper text-stone",
  brand: "bg-blush text-brand-deep",
};
