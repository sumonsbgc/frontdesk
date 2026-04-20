"use server";

import { api2 } from "@/api/Api";
import { verifySession } from "@/lib/session";
import { cookies } from "next/headers";
import type { CheckinFormValues } from "../checkin.types";
import { stepOneSchema, stepTwoSchema } from "../checkin.schema";

type SubmitResult = {
	success: boolean;
	message?: string;
	errors?: Record<string, string[]>;
};

export const submitCheckinFormAction = async (
	values: CheckinFormValues,
): Promise<SubmitResult> => {
	try {
		const { isAuthenticated } = await verifySession();
		if (!isAuthenticated) {
			return { success: false, message: "Not authenticated" };
		}

		// #3 — Server-side validation before calling the API
		const fullSchema = stepOneSchema.merge(stepTwoSchema);
		const parsed = fullSchema.safeParse(values);
		if (!parsed.success) {
			return {
				success: false,
				errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
			};
		}

		const payload = {
			pms_slug: values.pms_slug,
			platform: values.platform,
			city: values.city,
			reservation_id: values.reservation_id,
			full_name: values.full_name,
			email: values.email,
			phone: values.phone,
			has_vehicles: values.has_vehicles,
			vehicle_list: values.has_vehicles ? values.vehicle_list : [],
			has_guests: values.has_guests,
			guest_list: values.has_guests ? values.guest_list : [],
			has_pets: values.has_pets,
			pet_list: values.has_pets ? values.pet_list : [],
			early_checkin: values.early_checkin,
			late_checkout: values.late_checkout,
			house_rules: values.house_rules,
			all_basic_rules: values.all_basic_rules,
			all_rule_terms: values.all_rule_terms,
			signature: values.signature,
			usage_agreement: values.usage_agreement,
			agreement_copy: values.agreement_copy,
		};

		const res = await api2.post("checkin-forms", payload);

		if (!res.success) {
			return { success: false, message: "Failed to submit check-in form" };
		}

		return { success: true };
	} catch {
		return { success: false, message: "An unexpected error occurred" };
	}
};

export const setActiveReservationAction = async (
	confirmationCode: string,
	checkOutDate?: string,
): Promise<void> => {
	try {
		let maxAge = 60 * 60 * 24 * 7;
		if (checkOutDate) {
			const checkOutMs = new Date(checkOutDate).getTime();
			const nowMs = new Date().setHours(0, 0, 0, 0);
			const diff = Math.floor((checkOutMs - nowMs) / 1000);
			if (diff > 0) maxAge = diff;
		}
		const cookieStore = await cookies();
		cookieStore.set("activeReservation", confirmationCode, {
			httpOnly: process.env.NODE_ENV === "production",
			maxAge,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
		});
	} catch {
		// non-critical
	}
};

export const updateSessionEmailAction = async (
	email: string,
): Promise<void> => {
	try {
		const cookieStore = await cookies();
		if (email) {
			cookieStore.set("email", email, {
				httpOnly: process.env.NODE_ENV === "production",
				maxAge: 60 * 60 * 24 * 7,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});
		}
	} catch {
		// non-critical, ignore
	}
};
