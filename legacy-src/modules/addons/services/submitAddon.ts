"use server";

import { api2 } from "@/api/Api";

type SubmitAddonInput = {
	reservationId: string;
	confirmationCode?: string;
	addonSlug: string;
	addonTitle: string;
	hostawaySlug?: string;
	amount: number;
	petCount?: number;
};

type SubmitResult = {
	success: boolean;
	message?: string;
};

// TODO: verify endpoint with backend
export async function submitAddonAction(
	input: SubmitAddonInput,
): Promise<SubmitResult> {
	try {
		const payload = {
			reservation_id: input.reservationId,
			confirmation_code: input.confirmationCode,
			addon_slug: input.addonSlug,
			addon_title: input.addonTitle,
			hostaway_slug: input.hostawaySlug,
			amount: input.amount,
			pet_count: input.petCount,
		};

		await api2.post("addons/purchase", payload);

		return { success: true };
	} catch (err) {
		const message =
			err instanceof Error ? err.message : "Failed to purchase addon.";
		return { success: false, message };
	}
}
