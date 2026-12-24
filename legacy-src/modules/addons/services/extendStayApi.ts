import { api2 } from "@/api/Api";

type PricingParams = {
	listingId: string;
	pms_slug: string;
	guestCount: number;
	fromDate: string;
	toDate: string;
	reservationId: string;
	pet_fee?: number;
};

type PricingResponse = {
	data: { subTotalPrice: number };
	success: boolean;
};

type UnavailableParams = {
	listingId: string;
	pms_slug: string;
	fromDate: string;
	toDate: string;
};

type UnavailableResponse = {
	data: string[];
	success: boolean;
};

export const fetchExtendStayPricing = async (
	params: PricingParams,
): Promise<number | null> => {
	try {
		const res = await api2.get<PricingResponse>("get/price/detail", { params });
		if (!res.success || !res.data?.data) return null;
		return res.data.data.subTotalPrice ?? null;
	} catch {
		return null;
	}
};

export const fetchUnavailableDates = async (
	params: UnavailableParams,
): Promise<string[]> => {
	try {
		const res = await api2.get<UnavailableResponse>("get/unavailable/days", {
			params,
		});
		if (!res.success || !res.data?.data) return [];
		return res.data.data;
	} catch {
		return [];
	}
};
