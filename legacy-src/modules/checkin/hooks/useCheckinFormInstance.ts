"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "@tanstack/react-form";
import type { Reservation } from "@/models/Reservation";
import { HOUSE_RULES } from "../checkin.constants";
import type { CheckinFormValues } from "../checkin.types";

type Args = {
	reservation: Reservation | null;
	isAirbnb: boolean;
	hasExistingDocs: boolean;
	onSubmit: (values: CheckinFormValues) => Promise<void>;
};

export const useCheckinFormInstance = ({
	reservation,
	isAirbnb,
	hasExistingDocs,
	onSubmit,
}: Args) => {
	return useForm<
		CheckinFormValues,
		any,
		any,
		any,
		any,
		any,
		any,
		any,
		any,
		any,
		any,
		any
	>({
		defaultValues: {
			pms_slug: "guesty",
			platform: reservation?.reservationSource ?? "",
			city: reservation?.listing?.city ?? "",
			reservation_id: reservation?.id ?? "",
			full_name: reservation?.guest?.fullName ?? "",
			email: isAirbnb ? "" : (reservation?.guest?.email ?? ""),
			phone: reservation?.guest?.phone ?? "",
			has_vehicles: false,
			vehicle_list: [],
			has_guests: false,
			guest_list: [],
			has_pets: false,
			pet_list: [],
			early_checkin: false,
			late_checkout: false,
			house_rules: HOUSE_RULES.map((r) => ({ [r.name]: false })),
			all_basic_rules: false,
			all_rule_terms: false,
			signature: "",
			has_written: false,
			usage_agreement: false,
			agreement_copy: false,
			isDocumentUploaded: hasExistingDocs,
		},
		onSubmit: async ({ value }) => onSubmit(value),
	});
};
