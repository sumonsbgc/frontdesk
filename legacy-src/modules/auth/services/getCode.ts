"use server";
import z from "zod";
import { redirect } from "next/navigation";
import { api } from "@/api/Api";
import { FormState, getCodeSchema } from "../validation/verification.schema";
import { cookies } from "next/headers";

export const getCode = async (state: FormState, formData: FormData) => {
	const loginCode = formData.get("login_code");
	const validator = getCodeSchema.safeParse({
		login_code: loginCode,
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

	if (!z.email().safeParse(loginCode).success) {
		return redirect("/checkin/" + encodeURIComponent(String(loginCode)));
	}

	// if email then hit api
	const res = await api.post("get-verification-code", {
		email: String(loginCode),
	});

	const data = res.data as { status: boolean; message: string };
	console.log(data, "response data");

	// if fail then show error
	if (!data.status) {
		return {
			errors: {
				login_code: data.message,
			},
		};
	}

	const cookieStore = await cookies();
	cookieStore.set("email", String(loginCode), {
		httpOnly: true,
		path: "/",
		maxAge: 60 * 60 * 24 * 7, // 7 days
	});

	return redirect("/verify");
};
