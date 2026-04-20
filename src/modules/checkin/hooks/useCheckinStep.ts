"use client";

import { useCallback, useState } from "react";
import { STEP_SCHEMAS, airbnbOnlySchema } from "../checkin.schema";
import type { CheckinFormInstance, UploadedFile } from "../checkin.types";

type Args = {
	form: CheckinFormInstance;
	isAirbnb: boolean;
	totalSteps: number;
	uploadedFiles: UploadedFile[];
	hasWrittenSignature: boolean;
	savedSignature: string;
	isLoading: boolean;
	/** Step state lifted to the provider so persistence + submit share the same source */
	step: number;
	setStep: (step: number) => void;
	/** Called when the final step passes validation (non-airbnb) */
	onComplete: () => Promise<void>;
	/** Called when airbnb single-step validation passes */
	onAirbnbComplete: (email: string) => Promise<void>;
	/** Called after step 0 advances — use to persist email to session */
	onStepZeroComplete?: (email: string) => Promise<void>;
};

export const useCheckinStep = ({
	form,
	isAirbnb,
	totalSteps,
	uploadedFiles,
	hasWrittenSignature,
	savedSignature,
	isLoading,
	step,
	setStep,
	onComplete,
	onAirbnbComplete,
	onStepZeroComplete,
}: Args) => {
	const [stepErrors, setStepErrors] = useState<
		Record<string, string[] | undefined>
	>({});

	const clearFieldError = useCallback((field: string) => {
		setStepErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});
	}, []);

	const handleNext = useCallback(async () => {
		const values = form.state.values;

		// Airbnb: single-step flow — validate then hand off
		if (isAirbnb) {
			const result = airbnbOnlySchema.safeParse(values);
			if (!result.success) {
				setStepErrors(
					result.error.flatten().fieldErrors as Record<string, string[]>,
				);
				return;
			}
			setStepErrors({});
			await onAirbnbComplete(values.email);
			return;
		}

		// Standard: build the data slice each step needs to validate
		const dataToValidate =
			step === 2
				? { isDocumentUploaded: uploadedFiles.length > 0 }
				: step === 1
					? {
							...values,
							has_written: hasWrittenSignature,
							signature: savedSignature || values.signature,
						}
					: values;

		const result = STEP_SCHEMAS[step].safeParse(dataToValidate);
		if (!result.success) {
			setStepErrors(
				result.error.flatten().fieldErrors as Record<string, string[]>,
			);
			window.scrollTo({ top: 0, behavior: "smooth" });
			return;
		}
		setStepErrors({});

		if (step < totalSteps - 1) {
			if (step === 0) await onStepZeroComplete?.(values.email);
			setStep(step + 1);
			window.scrollTo({ top: 0, behavior: "smooth" });
		} else {
			await onComplete();
		}
	}, [
		form,
		step,
		setStep,
		totalSteps,
		isAirbnb,
		uploadedFiles.length,
		hasWrittenSignature,
		savedSignature,
		onComplete,
		onAirbnbComplete,
		onStepZeroComplete,
	]);

	const handlePrevious = useCallback(() => {
		if (step > 0) {
			setStep(step - 1);
			setStepErrors({});
			window.scrollTo({ top: 0, behavior: "smooth" });
		}
	}, [step, setStep]);

	return {
		isLoading,
		stepErrors,
		clearFieldError,
		handleNext,
		handlePrevious,
	};
};
