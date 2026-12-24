"use server";

import { cookies } from "next/headers";
import { api2 } from "@/api/Api";
import { CacheTags } from "@/enum/CacheTags";
import { Reservation } from "@/models/Reservation";

type ReservationsResponse = {
	data: Reservation[];
	status: number;
	success: boolean;
};

/**
 * Fetch all reservations for the authenticated guest.
 *
 * Reads the `email` cookie (set after OTP verification). Returns an empty array
 * when the cookie is missing or the upstream call fails. Cached under the
 * `Reservations` tag so server actions can invalidate it.
 */
export const getReservations = async (): Promise<Reservation[]> => {
	try {
		const cookieStore = await cookies();
		const email = cookieStore.get("email")?.value;

		if (!email) return [];

		const res = await api2.get<ReservationsResponse>("get/all/reservation", {
			params: { pms_slug: "guesty", email, limit: 50, skip: 0 },
			next: { tags: [CacheTags.Reservations], revalidate: 300 },
		});

		console.log("Reservations response:", res); // Log the entire response for debugging

		if (!res.success || !res.data) {
			console.error("Failed to fetch reservations:", res.error);
			return [];
		}

		return res.data.data ?? [];
	} catch (error) {
		console.error("Error fetching reservations:", error);
		return [];
	}
};
