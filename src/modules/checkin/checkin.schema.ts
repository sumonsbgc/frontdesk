import { z } from "zod";
import { VEHICLE_PLATFORMS } from "./checkin.constants";

// Item-level schemas used only when has_* is true (inside superRefine)
const vehicleItemSchema = z.object({
	vehicle_number: z
		.string()
		.trim()
		.min(2, "Vehicle Plate Number must be at least 2 characters")
		.max(20, "Cannot exceed 20 characters"),
	vehicle_type: z.string().trim().max(20, "Cannot exceed 20 characters").optional(),
});

const guestItemSchema = z.object({
	full_name: z.string().trim().min(1, "Guest Full Name is required"),
	email: z.string().optional(),
});

const petItemSchema = z.object({
	pet_type: z.string().min(1, "Pet Type is required"),
});

export const stepOneSchema = z
	.object({
		city: z.string().optional().default(""),
		email: z.string().trim().email("Please enter a valid email address"),
		phone: z
			.string()
			.trim()
			.min(10, "Phone must be at least 10 digits")
			.max(15, "Phone cannot exceed 15 digits"),
		// Use z.any() for list fields — item validation is conditional in superRefine
		has_vehicles: z.boolean().nullable().optional(),
		vehicle_list: z.array(z.any()).nullable().optional(),
		has_guests: z.boolean(),
		guest_list: z.array(z.any()).nullable().optional(),
		has_pets: z.boolean(),
		pet_list: z.array(z.any()).nullable().optional(),
		early_checkin: z.boolean(),
		late_checkout: z.boolean(),
	})
	.superRefine((data, ctx) => {
		const city = data.city?.toLowerCase().trim();

		// Vehicles — only for vehicle-platform cities
		if (VEHICLE_PLATFORMS.has(city) && data.has_vehicles == null) {
			ctx.addIssue({
				code: "custom",
				message: "Please specify if you are bringing a vehicle",
				path: ["has_vehicles"],
			});
		}
		if (data.has_vehicles) {
			if (!data.vehicle_list?.length) {
				ctx.addIssue({
					code: "custom",
					message: "Vehicle Information is required",
					path: ["vehicle_list"],
				});
			} else {
				data.vehicle_list.forEach((v: unknown, idx: number) => {
					const parsed = vehicleItemSchema.safeParse(v);
					if (!parsed.success) {
						parsed.error.issues.forEach((issue) => {
							ctx.addIssue({
								...issue,
								path: [`vehicle_list[${idx}].${issue.path.join(".")}`],
							});
						});
					}
				});
			}
		}

		// Guests — only when has_guests is true
		if (data.has_guests) {
			if (!data.guest_list?.length) {
				ctx.addIssue({
					code: "custom",
					message: "Guest Information is required",
					path: ["guest_list"],
				});
			} else {
				data.guest_list.forEach((g: unknown, idx: number) => {
					const parsed = guestItemSchema.safeParse(g);
					if (!parsed.success) {
						parsed.error.issues.forEach((issue) => {
							ctx.addIssue({
								...issue,
								path: [`guest_list[${idx}].${issue.path.join(".")}`],
							});
						});
					}
				});
			}
		}

		// Pets — only when has_pets is true
		if (data.has_pets) {
			if (!data.pet_list?.length) {
				ctx.addIssue({
					code: "custom",
					message: "Pet Information is required",
					path: ["pet_list"],
				});
			} else {
				data.pet_list.forEach((p: unknown, idx: number) => {
					const parsed = petItemSchema.safeParse(p);
					if (!parsed.success) {
						parsed.error.issues.forEach((issue) => {
							ctx.addIssue({
								...issue,
								path: [`pet_list[${idx}].${issue.path.join(".")}`],
							});
						});
					}
				});
			}
		}
	});

export const stepTwoSchema = z
	.object({
		all_basic_rules: z
			.boolean()
			.refine((v) => v === true, "Please agree to all the basic house rules"),
		all_rule_terms: z
			.boolean()
			.refine(
				(v) => v === true,
				"You have to agree to the house rules to continue",
			),
		has_written: z.boolean(),
		signature: z.string().optional(),
		usage_agreement: z
			.boolean()
			.refine(
				(v) => v === true,
				"You have to agree to the usage agreement to continue",
			),
	})
	.superRefine((data, ctx) => {
		if (!data.has_written && !data.signature) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Please draw your signature to continue",
				path: ["signature"],
			});
		}
	});

export const stepThreeSchema = z.object({
	isDocumentUploaded: z
		.boolean()
		.refine((v) => v === true, "Please upload at least one identity document"),
});

export const stepFourSchema = z.object({});

export const airbnbOnlySchema = z.object({
	email: z.string().trim().email("Please enter a valid email address"),
	phone: z
		.string()
		.trim()
		.min(10, "Phone must be at least 10 digits")
		.max(15, "Phone cannot exceed 15 digits"),
});

export const STEP_SCHEMAS = [
	stepOneSchema,
	stepTwoSchema,
	stepThreeSchema,
	stepFourSchema,
];
