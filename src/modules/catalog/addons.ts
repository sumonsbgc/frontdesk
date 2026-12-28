import { doorHold, doorsPath, tileStatus, type DoorHold } from "@/modules/doors/holds";
import type { ApiDoorAccess, ApiInvoiceItem, ApiReservation, StayTimeState } from "@/modules/reservations/types";
import type { ApiAddOn, ApiAddOnItem } from "./types";

export const DOOR_CODE_SLUG = "door-code";

export const MAX_PETS = 2;

export const CHECK_IN_SLUGS = new Set(["security-deposit", "verification-document", "selfie"]);

export const EXTEND_STAY_SLUG = "extended-stay";

export const PETS_SLUG = "add-pets";

export const PAY_LATER_FEE_TYPE = "pay_later_fee";

export const SUPPORT_PHONE = "+14803313630";

export type SupportChannel = "call" | "text";

export type TileTarget =
  | { kind: "details"; href: string }
  | { kind: "extend" }
  | { kind: "pay_later" }
  | { kind: "support"; channel: SupportChannel; phone: string; code: string }
  | { kind: "link"; href: string }
  | { kind: "door"; href: string; hold: DoorHold | null; status: string }
  | { kind: "external"; href: string }
  | { kind: "none" };

const ONCE_PER_STAY_FEE_TYPES = new Set(["early_check_in", "late_check_out", "late_check_in", "waiver", "deposit", "cleaning", "pay_later_fee"]);

export function bookedAddOnKeys(items: ApiInvoiceItem[]): Set<string> {
  return new Set(items.filter((item) => !item.is_tax).flatMap((item) => [item.add_on_item_id, item.second_identifier].filter((key): key is string => Boolean(key))));
}

export function isOnBooking(item: ApiAddOnItem, booked: Set<string>): boolean {
  if (!ONCE_PER_STAY_FEE_TYPES.has(item.feeType)) return false;
  return booked.has(item.id) || (item.secondIdentifier !== null && booked.has(item.secondIdentifier));
}

export function isPriced(item: ApiAddOnItem): boolean {
  return (item.amountMinor ?? 0) > 0 || (item.percentPpm ?? 0) > 0;
}

export function isPerPet(item: ApiAddOnItem): boolean {
  return item.per === "pet";
}

export function isNightly(item: ApiAddOnItem): boolean {
  return item.frequency === "per_night";
}

export function isNightlyPetFee(item: ApiAddOnItem): boolean {
  return isPerPet(item) && isNightly(item);
}

export function petsOnBooking(items: ApiInvoiceItem[], fee: ApiAddOnItem, nights: number): number {
  const lines = items.filter((item) => !item.is_tax && (item.add_on_item_id === fee.id || (fee.secondIdentifier !== null && item.second_identifier === fee.secondIdentifier)));
  const petNights = lines.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
  if (petNights > 0) return Math.max(1, Math.round(petNights / Math.max(1, nights)));

  const perPet = unitPrice(fee) * Math.max(1, nights);
  if (perPet <= 0) return 0;
  const charged = lines.reduce((sum, item) => sum + item.amount, 0);
  return charged > 0 ? Math.max(1, Math.round(charged / perPet)) : 0;
}

function localMinute(timeZone: string | null): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZone ?? undefined,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")} ${read("hour")}:${read("minute")}`;
}

type TimedStay = Pick<ApiReservation, "check_in" | "check_out" | "listing" | "stay_times">;

function feeTypesIn(state: StayTimeState, { stay_times: times }: TimedStay): Set<string> {
  return new Set([...(times?.early_check_in.state === state ? ["early_check_in"] : []), ...(times?.late_check_out.state === state ? ["late_check_out"] : [])]);
}

export function takenFeeTypes(reservation: TimedStay): Set<string> {
  return feeTypesIn("not_free", reservation);
}

export function pastFeeTypes(reservation: TimedStay): Set<string> {
  if (reservation.stay_times) return feeTypesIn("past", reservation);
  const now = localMinute(reservation.listing?.timezone ?? null);
  const arrival = `${reservation.check_in.slice(0, 10)} ${(reservation.listing?.check_in_time ?? "16:00").slice(0, 5)}`;
  const departure = `${reservation.check_out.slice(0, 10)} ${(reservation.listing?.check_out_time ?? "10:00").slice(0, 5)}`;
  return new Set([...(now >= arrival ? ["early_check_in"] : []), ...(now >= departure ? ["late_check_out"] : [])]);
}

export function petsAllowed(reservation: Pick<ApiReservation, "listing">): boolean {
  return reservation.listing?.pets_allowed !== false;
}

export function isPast(addOn: ApiAddOn, past: Set<string>): boolean {
  const items = sellableItems(addOn);
  return items.length > 0 && items.every((item) => past.has(item.feeType));
}

export function isPayLater(addOn: ApiAddOn): boolean {
  return addOn.items.some((item) => item.feeType === PAY_LATER_FEE_TYPE);
}

export function sellableItems(addOn: ApiAddOn): ApiAddOnItem[] {
  if (CHECK_IN_SLUGS.has(addOn.slug) || isPayLater(addOn)) return [];
  return addOn.items.filter(isPriced);
}

export function isAddOnOnBooking(addOn: ApiAddOn, booked: Set<string>): boolean {
  const items = sellableItems(addOn);
  return items.length > 0 && items.every((item) => isOnBooking(item, booked));
}

export function opensDetails(addOn: ApiAddOn): boolean {
  return addOn.slug !== EXTEND_STAY_SLUG && sellableItems(addOn).length > 0;
}

export function detailsHref(slug: string): string {
  return `/reservations?addon=${encodeURIComponent(slug)}`;
}

function doorTarget(code: string, access: ApiDoorAccess): TileTarget {
  const released = access.state === "released";

  return {
    kind: "door",
    href: doorsPath(code),
    hold: released ? null : doorHold(access.reason ?? "check_in_form", code),
    status: tileStatus(access),
  };
}

export function targetFor(addOn: ApiAddOn, code: string, contactPhone: string | null, doorAccess: ApiDoorAccess | null = null): TileTarget {
  if (addOn.slug === DOOR_CODE_SLUG && doorAccess?.offered) return doorTarget(code, doorAccess);
  if (addOn.slug === EXTEND_STAY_SLUG) return { kind: "extend" };
  if (isPayLater(addOn)) return { kind: "pay_later" };
  if (opensDetails(addOn)) return { kind: "details", href: detailsHref(addOn.slug) };
  if (CHECK_IN_SLUGS.has(addOn.slug)) return { kind: "link", href: `/reservations/${encodeURIComponent(code)}/check-in` };

  const phone = contactPhone?.replace(/[^\d+]/g, "") || SUPPORT_PHONE;
  switch (addOn.slug) {
    case "reservation-details":
      return { kind: "link", href: `/reservations/${encodeURIComponent(code)}` };
    case "maintenance-request":
      return { kind: "link", href: `/reservations/${encodeURIComponent(code)}/maintenance` };
    case "call-support":
      return { kind: "support", channel: "call", phone, code };
    case "text-support":
      return { kind: "support", channel: "text", phone, code };
    default:
      return { kind: "none" };
  }
}

export function unitPrice(item: ApiAddOnItem): number {
  return (item.amountMinor ?? 0) / 100;
}
