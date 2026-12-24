"use server";

import { api2 } from "@/api/Api";
import { verifySession } from "@/lib/session";

type SubmitExtendStayInput = {
	reservationId: string;
	confirmationCode: string;
	listingId: string;
	fromDate: string;
	toDate: string;
	amount: number;
	nights: number;
	guestCount: number;
	pms_slug: string;
};

type SubmitResult = { success: boolean; message?: string };

export const submitExtendStayAction = async (
	input: SubmitExtendStayInput,
): Promise<SubmitResult> => {
	try {
		const { isAuthenticated } = await verifySession();
		if (!isAuthenticated) return { success: false, message: "Not authenticated" };

		const payload = {
			pms_slug: input.pms_slug,
			reservation_id: input.reservationId,
			confirmation_code: input.confirmationCode,
			listing_id: input.listingId,
			from_date: input.fromDate,
			to_date: input.toDate,
			amount: input.amount,
			nights: input.nights,
			guest_count: input.guestCount,
		};

		// TODO: verify endpoint with backend
		const res = await api2.post("extend-stay", payload);
		if (!res.success) {
			return { success: false, message: "Failed to extend stay. Please try again." };
		}
		return { success: true };
	} catch {
		return { success: false, message: "An unexpected error occurred." };
	}
};
