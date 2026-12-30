import type { ApiDoorAccess } from "@/modules/reservations/types";
import { DOOR_CODE_SLUG, EXTEND_STAY_SLUG, PETS_SLUG } from "./addons";
import type { ApiAddOn } from "./types";

type FlowEntry = { slug: string } | { feeType: string };

const MAIN_FLOW: FlowEntry[] = [
  { slug: EXTEND_STAY_SLUG },
  { slug: "maintenance-request" },
  { slug: DOOR_CODE_SLUG },
  { slug: "reservation-details" },
  { slug: "text-support" },
  { slug: "call-support" },
  { feeType: "early_check_in" },
  { feeType: "late_check_out" },
  { slug: PETS_SLUG },
];

export const CHECK_IN_FLOW = ["pets", "early_check_in", "late_check_out", "protection"] as const;

export type CheckInFlowStep = (typeof CHECK_IN_FLOW)[number];

function matches(addOn: ApiAddOn, entry: FlowEntry): boolean {
  return "slug" in entry ? addOn.slug === entry.slug : addOn.items.some((item) => item.feeType === entry.feeType);
}

function offered(addOn: ApiAddOn, doorAccess: ApiDoorAccess | null): boolean {
  return addOn.slug !== DOOR_CODE_SLUG || Boolean(doorAccess?.offered);
}

export function mainFlowAddOns(addOns: ApiAddOn[], doorAccess: ApiDoorAccess | null): ApiAddOn[] {
  const picked = new Set<string>();

  return MAIN_FLOW.flatMap((entry) => {
    const addOn = addOns.find((candidate) => !picked.has(candidate.id) && matches(candidate, entry));
    if (!addOn || !offered(addOn, doorAccess)) return [];
    picked.add(addOn.id);
    return [addOn];
  });
}
