import { AddonRes } from "./type";
import { AddonMode, IAddon } from "@/models/Addon";
import {
	AddonSlugs,
	slugToTypeMap,
	verificationAddonSlugs,
	verificationOnlySlugs,
} from "../const";

export const getTransformAddons = (addons: AddonRes[]) => {
	const mainAddons = new Map<string, IAddon>();
	const verificationAddons = new Map<string, IAddon>();
	const sortedAddons = [...addons].sort((a, b) => a.order - b.order);

	for (const addon of sortedAddons) {
		const mapped = mapToAddon(addon);

		if (verificationAddonSlugs.has(mapped.slug)) {
			verificationAddons.set(mapped.slug, mapped);
		}

		if (!verificationOnlySlugs.has(mapped.slug)) {
			mainAddons.set(mapped.slug, mapped);
		}
	}

	return {
		mainAddons,
		verificationAddons,
	};
};

const mapToAddon = (raw: AddonRes): IAddon => {
	const addon: IAddon = {
		id: raw.id,
		order: raw.order,
		icon: raw.icon,
		title: raw.title,
		slug: raw.slug,
		description: raw.description,
		price: Number(raw.price),
		secondIdentifier: raw.second_identifier,
		normalType: raw.invoice_item_type,
		dailyPetFee: 0,
		sanitizationFee: 0,
		addonType: raw.addon_type,
		type: getType(raw.slug),
	};

	if (raw.slug === AddonSlugs.ADD_PETS && raw.more_fields?.length > 0) {
		const petFields = raw.more_fields[0];
		addon.sanitizationFee = Number(petFields?.price) || 0;
		addon.dailyPetFee = Number(petFields?.recurring_amount) || 0;
	}

	if (raw.more_fields?.length > 0) {
		addon.moreFields = raw.more_fields;
	}

	return addon;
};

const getType = (slug: string): AddonMode =>
	slugToTypeMap.get(slug) ?? "params";
