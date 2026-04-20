"use server";

import { redirect } from "next/navigation";
import { api } from "@/api/Api";

import {
	FormState,
	verificationSchema,
} from "../validation/verification.schema";
import { cookies } from "next/headers";
import { createSession } from "@/lib/session";
import { IUser } from "@/models/User";

export const verifyCode = async (state: FormState, formData: FormData) => {
	const code = formData.get("code");
	const validator = verificationSchema.safeParse({
		code: code,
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

	const cookiesStore = await cookies();
	const email = cookiesStore.get("email")?.value;

	// if email then hit api
	const res = await api.post("check-verification-code", {
		email: email,
		code: code,
	});

	const data = res.data as { status: boolean; message: string; user: IUser };

	// if fail then show error
	if (!data.status) {
		return {
			errors: {
				code: data.message,
			},
		};
	}

	const user: IUser = data?.user;
	// if success then create a session and set in cookie
	await createSession({
		email: user.email,
		_id: user._id,
		fullName: user.fullName,
	});

	return redirect("/reservation/manage");
};
