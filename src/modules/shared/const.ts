import { AddonMode } from "@/models/Addon";

export const AddonSlugs = {
	EXTEND_STAY: "extended-stay",
	PAY_LATER: "pay-later",
	CALL_SUPPORT: "call-support",
	TEXT_SUPPORT: "text-support",

	VERIFICATION_DOCUMENT: "verification-document",
	SECURITY_DEPOSIT: "security-deposit",
	SELFIE: "selfie",

	EARLY_CHECK_IN: "early-check-in",
	LATE_CHECK_OUT: "late-check-out",
	ADD_PETS: "add-pets",

	MAINTENANCE_REQUEST: "maintenance-request",
	RESERVATION_DETAILS: "reservation-details",
	MARKET_PLACE: "market-place",
	CHANGE_RESERVATION: "change-reservation",
	DOOR_CODE: "door-code",
} as const;

export type IAddonSlug = (typeof AddonSlugs)[keyof typeof AddonSlugs];

const verificationOnlySlugs = new Set<string>([
	AddonSlugs.VERIFICATION_DOCUMENT,
	AddonSlugs.SECURITY_DEPOSIT,
	AddonSlugs.SELFIE,
]);

const verificationAddonSlugs = new Set<string>([
	AddonSlugs.VERIFICATION_DOCUMENT,
	AddonSlugs.SECURITY_DEPOSIT,
	AddonSlugs.SELFIE,
	AddonSlugs.EARLY_CHECK_IN,
	AddonSlugs.LATE_CHECK_OUT,
	AddonSlugs.ADD_PETS,
]);

const slugToTypeMap = new Map<string, AddonMode>([
	[AddonSlugs.EXTEND_STAY, "modal"],
	[AddonSlugs.PAY_LATER, "modal"],
	[AddonSlugs.CALL_SUPPORT, "modal"],
	[AddonSlugs.TEXT_SUPPORT, "modal"],

	[AddonSlugs.MAINTENANCE_REQUEST, "redirect"],
	[AddonSlugs.DOOR_CODE, "redirect"],
	[AddonSlugs.RESERVATION_DETAILS, "redirect"],
	[AddonSlugs.MARKET_PLACE, "redirect"],
	[AddonSlugs.CHANGE_RESERVATION, "redirect"],

	[AddonSlugs.EARLY_CHECK_IN, "params"],
	[AddonSlugs.LATE_CHECK_OUT, "params"],
	[AddonSlugs.ADD_PETS, "params"],
]);

export { verificationOnlySlugs, verificationAddonSlugs, slugToTypeMap };
