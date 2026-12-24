"use server";
import { cookies } from "next/headers";
import { api } from "@/api/Api";
import { getCodeSchema } from "../validation/verification.schema";

export const resendCode = async () => {
	const cookieStore = await cookies();
	const email = cookieStore.get("email")?.value;

	const validator = getCodeSchema.safeParse({
		login_code: email,
	});

	if (!validator.success) {
		const issues = validator.error.issues;
		const errors: Record<string, string> = {};

		issues.forEach((issue) => {
			errors[issue.path[0].toString()] = issue.message;
		});

		return {
			errors: errors,
		};
	}

	const res = await api.post("get-verification-code", { email });
	const data = res.data as { status: boolean; message: string };

	return {
		success: data.status,
		message: data.message,
	};
};
