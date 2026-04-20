import { api, api2 } from "@/api/Api";
import { Reservation } from "@/models/Reservation";
import { PetType, WaiverField } from "../checkin.types";

type ReservationResponse = {
	data: Reservation;
	status: number;
	success: boolean;
};

type PetsResponse = {
	data: PetType[];
	status: number;
	success: boolean;
};

type FormSettingsAddon = {
	slug: string;
	more_fields?: Array<{
		slug: string;
		title: string;
		price: number;
		invoice_item_type: string;
		hostaway_title: string;
		hostaway_slug: string;
		second_identifier: string;
	}>;
};

type FormSettingsResponse = {
	data: { addons: FormSettingsAddon[] };
	status: number;
	success: boolean;
};

export const getCheckinReservation = async (
	confirmationCode: string,
): Promise<Reservation | null> => {
	try {
		const res = await api2.get<ReservationResponse>("get/reservation", {
			params: { pms_slug: "guesty", confirmationCode },
		});

		if (!res.success || !res.data?.data) return null;
		return res.data.data;
	} catch {
		return null;
	}
};

export const getPetTypes = async (): Promise<PetType[]> => {
	"use cache";
	try {
		const res = await api.get<PetsResponse>("pet-types");
		if (!res.success || !res.data?.data) return [];
		return res.data.data;
	} catch {
		return [];
	}
};

export const getWaiverOptions = async (): Promise<{
	damageWaiver: WaiverField | null;
	securityDeposit: WaiverField | null;
}> => {
	"use cache";
	try {
		const res = await api.get<FormSettingsResponse>("form-settings");
		if (!res.success || !res.data?.data) {
			return { damageWaiver: null, securityDeposit: null };
		}

		const securityDepositAddon = res.data.data.addons?.find(
			(a) => a.slug === "security-deposit",
		);
		const fields = securityDepositAddon?.more_fields ?? [];

		const damageWaiver = fields.find((f) => f.slug === "damage-waiver") ?? null;
		const securityDeposit =
			fields.find((f) => f.slug === "security-deposit") ?? null;

		return { damageWaiver, securityDeposit };
	} catch {
		return { damageWaiver: null, securityDeposit: null };
	}
};
