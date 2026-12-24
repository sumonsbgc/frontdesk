import * as z from "zod";

export const getCodeSchema = z.object({
	login_code: z
		.string()
		.min(1, "This field is required")
		.superRefine((val, ctx) => {
			if (!val || val.trim().length === 0) return;

			const isEmailValid = z.email().safeParse(val).success;
			const isReservaionIdValid = z
				.string()
				.min(6)
				.max(20)
				.safeParse(val).success;

			if (!isEmailValid && !isReservaionIdValid) {
				ctx.addIssue({
					code: "custom",
					message: "Must be a valid email or reservation ID",
				});
			}
		}),
});

export const verificationSchema = z.object({
	code: z
		.string()
		.min(1, "This field is required")
		.length(6, "Verification code must be 6 digits")
		.regex(/^\d+$/, "Verification code must contain only digits"),
});

export type FormState =
	| {
			errors?: {
				login_code?: string;
			};
			message?: string;
	  }
	| undefined;
