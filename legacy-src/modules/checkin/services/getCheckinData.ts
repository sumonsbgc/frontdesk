import { api, api2 } from "@/api/Api";
import { Reservation } from "@/models/Reservation";
import { PetType, WaiverField } from "../checkin.types";

type ReservationResponse = {
	data: Reservation;
	status: number;
	success: boolean;
};

type PaginatedPets = {
	data: PetType[];
	current_page: number;
	last_page: number;
};

type PetsResponse = {
	data: PaginatedPets;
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

		const { data: pets, last_page } = res.data.data;
		if (last_page <= 1) return pets;

		const rest = await Promise.all(
			Array.from({ length: last_page - 1 }, (_, i) =>
				api.get<PetsResponse>("pet-types", { params: { page: i + 2 } }),
			),
		);

		return rest.reduce(
			(all, page) => (page.success && page.data?.data ? [...all, ...page.data.data.data] : all),
			pets,
		);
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
