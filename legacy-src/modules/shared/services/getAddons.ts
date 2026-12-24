// import { cache } from "react";

import { api } from "@/api/Api";
import { CacheTags } from "@/enum/CacheTags";
import { AddonData, AddonResponse } from "./type";
import { getTransformAddons } from "./transformAddon";

export const getAddons = async (): Promise<AddonData> => {
	try {
		const res = await api.get<AddonResponse>("form-settings", {
			next: { tags: [CacheTags.Addons], revalidate: 7200 }, // Cache for 2 hours
		});

		if (!res.success || !res.data) {
			console.error("Failed to fetch addons:", res.error);
			return { mainAddons: new Map(), verificationAddons: new Map() };
		}

		const addonList = getTransformAddons(res.data.data);

		return addonList;
	} catch (error) {
		console.error("Error fetching addons:", error);
		return { mainAddons: new Map(), verificationAddons: new Map() };
	}
};
