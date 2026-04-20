"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import {
	setActiveReservationAction,
	submitCheckinFormAction,
	updateSessionEmailAction,
} from "../services/submitCheckinForm";
import type { CheckinFormValues, UploadedFile } from "../checkin.types";

type Args = {
	savedSignature: string;
	uploadedFiles: UploadedFile[];
	reservation: {
		id?: string;
		confirmationCode?: string;
		checkOut?: string;
	} | null;
	onLoadingChange: (v: boolean) => void;
	onSubmitError: (msg: string | null) => void;
	onClearPersistence: () => void;
};

type SubmitHook = {
	/** Called by form.onSubmit (non-airbnb final step) */
	handleSubmit: (values: CheckinFormValues) => Promise<void>;
	/** Called by useCheckinStep after airbnb validation passes */
	handleAirbnbComplete: (email: string) => Promise<void>;
};

export const useCheckinSubmit = ({
	savedSignature,
	uploadedFiles,
	reservation,
	onLoadingChange,
	onSubmitError,
	onClearPersistence,
}: Args): SubmitHook => {
	const router = useRouter();

	const handleSubmit = useCallback(
		async (values: CheckinFormValues) => {
			onLoadingChange(true);
			try {
				await Promise.all([
					updateSessionEmailAction(values.email),
					setActiveReservationAction(
						reservation?.confirmationCode ?? "",
						reservation?.checkOut,
					),
				]);
				const result = await submitCheckinFormAction({
					...values,
					signature: savedSignature || values.signature,
					isDocumentUploaded: uploadedFiles.length > 0,
				});
				if (result.success) {
					onSubmitError(null);
					onClearPersistence();
					router.push("/reservation/manage");
				} else {
					onSubmitError(
						result.message ?? "Submission failed. Please try again.",
					);
				}
			} catch {
				onSubmitError("An unexpected error occurred. Please try again.");
			} finally {
				onLoadingChange(false);
			}
		},
		[
			savedSignature,
			uploadedFiles,
			reservation?.confirmationCode,
			reservation?.checkOut,
			onLoadingChange,
			onSubmitError,
			onClearPersistence,
			router,
		],
	);

	const handleAirbnbComplete = useCallback(
		async (email: string) => {
			onLoadingChange(true);
			try {
				await updateSessionEmailAction(email);
				router.push(`/reservations/${reservation?.confirmationCode}`);
			} finally {
				onLoadingChange(false);
			}
		},
		[reservation?.confirmationCode, onLoadingChange, router],
	);

	return { handleSubmit, handleAirbnbComplete };
};
