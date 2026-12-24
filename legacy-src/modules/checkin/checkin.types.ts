/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "@tanstack/react-form";

export type Guest = { full_name: string; email: string };
export type Pet = { pet_type: string };
export type Vehicle = { vehicle_number: string; vehicle_type: string };

export type CheckinFormValues = {
	pms_slug: string;
	platform: string;
	city: string;
	reservation_id: string;
	full_name: string;
	email: string;
	phone: string;
	has_vehicles: boolean;
	vehicle_list: Vehicle[];
	has_guests: boolean;
	guest_list: Guest[];
	has_pets: boolean;
	pet_list: Pet[];
	early_checkin: boolean;
	late_checkout: boolean;
	house_rules: Record<string, boolean>[];
	all_basic_rules: boolean;
	all_rule_terms: boolean;
	signature: string;
	has_written: boolean;
	usage_agreement: boolean;
	agreement_copy: boolean;
	isDocumentUploaded: boolean;
};

export type TWaiverType = "security-deposit" | "damage-waiver";

export type UploadedFile = {
	uid: string;
	name: string;
	url?: string;
	docId?: string;
	isFileFromURL?: boolean;
	status?: "done" | "uploading" | "error" | "removed";
};

export type PetType = {
	id: number;
	pet_type: string;
};

export type WaiverField = {
	slug: string;
	title: string;
	price: number;
	invoice_item_type: string;
	hostaway_title: string;
	hostaway_slug: string;
	second_identifier: string;
};

// Derive CheckinFormInstance from the actual useForm return type.
// TanStack Form v1 requires all 12 generics; the factory pattern captures them.
const _formFactory = () =>
	useForm<
		CheckinFormValues,
		any, any, any, any, any, any, any, any, any, any, any
	>({} as any);

export type CheckinFormInstance = ReturnType<typeof _formFactory>;

// Re-export the flow state type from the hook so consumers can import it
// from a stable location without touching hook internals.
export type { CheckinFlowState } from "./hooks/useCheckinFlowState";
