import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const MONTH_DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function asUtcDate(isoDate: string): Date {
  return new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
}

export function formatStayDay(isoDate: string): string {
  return DAY_FORMAT.format(asUtcDate(isoDate));
}

export function formatMonthDay(isoDate: string): string {
  return MONTH_DAY_FORMAT.format(asUtcDate(isoDate));
}

export function formatClock(time: string | null | undefined): string | null {
  if (!time) return null;
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, "0")} ${suffix}` : `${hour} ${suffix}`;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const millisPerDay = 86_400_000;
  return Math.round((asUtcDate(checkOut).getTime() - asUtcDate(checkIn).getTime()) / millisPerDay);
}

const pluralRules = new Intl.PluralRules("en-US");

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${pluralRules.select(count) === "one" ? singular : plural}`;
}
