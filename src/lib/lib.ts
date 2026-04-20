"use server";

import { cookies } from "next/headers";
import dayjs from "dayjs";

export const getReservationParams = async () => {
	const cookieStore = await cookies();
	const email = cookieStore.get("email")?.value;
	const confirmationCode = cookieStore.get("activeReservation")?.value;

	if (!email && !confirmationCode) {
		throw new Error(
			"At least one of email or confirmationCode must be provided"
		);
	}

	if (confirmationCode) {
		return { confirmationCode: confirmationCode, email: null };
	}

	return { email: email, confirmationCode: null };
};

export const setActiveReservation = async (
	confirmationCode: string,
	checkOutDate?: string
) => {
	let maxAge = 60 * 60 * 24 * 7; // Default to 7 days

	if (checkOutDate) {
		const today = dayjs().startOf("day").toDate();
		const checkOutDay = dayjs(checkOutDate).startOf("day").toDate();
		const timeDifference = checkOutDay.getTime() - today.getTime();
		maxAge = Math.floor(timeDifference / 1000);
	}

	const cookieStore = await cookies();
	cookieStore.set("activeReservation", confirmationCode, {
		httpOnly: process.env.NODE_ENV === "production",
		maxAge: maxAge,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
	});
};
