import { doorHold, doorsPath, tileStatus, type DoorHold } from "@/modules/doors/holds";
import type { ApiDoorAccess } from "@/modules/reservations/types";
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

export function isPriced(item: ApiAddOnItem): boolean {
  return (item.amountMinor ?? 0) > 0 || (item.percentPpm ?? 0) > 0;
}

export function isPerPet(item: ApiAddOnItem): boolean {
  return item.per === "pet";
}

export function isPayLater(addOn: ApiAddOn): boolean {
  return addOn.items.some((item) => item.feeType === PAY_LATER_FEE_TYPE);
}

export function sellableItems(addOn: ApiAddOn): ApiAddOnItem[] {
  if (CHECK_IN_SLUGS.has(addOn.slug) || isPayLater(addOn)) return [];
  return addOn.items.filter(isPriced);
}

export function opensDetails(addOn: ApiAddOn): boolean {
  return addOn.slug !== EXTEND_STAY_SLUG && sellableItems(addOn).length > 0;
}

export function detailsHref(slug: string): string {
  return `/reservations?addon=${encodeURIComponent(slug)}`;
}

export function offersTile(addOn: ApiAddOn, doorAccess: ApiDoorAccess | null): boolean {
  return addOn.slug !== DOOR_CODE_SLUG || Boolean(doorAccess?.offered);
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
