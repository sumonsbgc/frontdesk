"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { usePathname } from "next/navigation";
import type { Reservation } from "@/models/Reservation";
import { AIRBNB_PLATFORMS } from "../checkin.constants";
import { updateSessionEmailAction } from "../services/submitCheckinForm";
import {
	getCheckinStorageKey,
	useCheckinPersistence,
} from "./useCheckinPersistence";
import { useCheckinDocuments } from "./useCheckinDocuments";
import { useCheckinSignature } from "./useCheckinSignature";
import { useCheckinWaiver } from "./useCheckinWaiver";
import { useCheckinFormInstance } from "./useCheckinFormInstance";
import { useCheckinSubmit } from "./useCheckinSubmit";
import { useCheckinStep } from "./useCheckinStep";
import type { PetType, WaiverField } from "../checkin.types";

type Args = {
	reservation: Reservation | null;
	petOptions: PetType[];
	damageWaiver: WaiverField | null;
	securityDeposit: WaiverField | null;
	initialStep?: number;
};

export const useCheckinFlowState = ({
	reservation,
	petOptions,
	damageWaiver,
	securityDeposit,
	initialStep = 0,
}: Args) => {
	const pathname = usePathname();

	const isAirbnb = AIRBNB_PLATFORMS.includes(
		reservation?.reservationSource?.toLowerCase() ?? "",
	);
	const totalSteps = isAirbnb ? 1 : 4;

	// 1. Independent state slices
	const documents = useCheckinDocuments({ reservation });
	const signature = useCheckinSignature({ reservation });
	const waiver = useCheckinWaiver();

	// 2. Primitives
	const [isLoading, setIsLoading] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [step, setStepRaw] = useState(initialStep);

	// URL sync using History API — avoids triggering a Next.js server re-render
	// (router.replace would re-render the Server Component and potentially remount the shell)
	const setStepWithUrl = useCallback(
		(next: number) => {
			setStepRaw(next);
			window.history.replaceState(null, "", `${pathname}?step=${next}`);
		},
		[pathname],
	);

	// Browser back button support — sync React state from URL on popstate
	useEffect(() => {
		const handlePop = () => {
			const params = new URLSearchParams(window.location.search);
			const urlStep = parseInt(params.get("step") ?? "0", 10);
			if (!isNaN(urlStep) && urlStep !== step) {
				setStepRaw(urlStep); // raw setter — URL already updated by browser
			}
		};
		window.addEventListener("popstate", handlePop);
		return () => window.removeEventListener("popstate", handlePop);
	}, [step]);

	// clearPersistence — inlined to break circular dep
	const clearPersistence = useCallback(() => {
		const key = getCheckinStorageKey(reservation?.id);
		if (!key) return;
		try {
			sessionStorage.removeItem(key);
		} catch {
			/* storage unavailable */
		}
	}, [reservation?.id]);

	// 3. Submit — no form dep
	const { handleSubmit, handleAirbnbComplete } = useCheckinSubmit({
		savedSignature: signature.savedSignature,
		uploadedFiles: documents.uploadedFiles,
		reservation,
		onLoadingChange: setIsLoading,
		onSubmitError: setSubmitError,
		onClearPersistence: clearPersistence,
	});

	// 4. Form instance — onSubmit wired directly
	const form = useCheckinFormInstance({
		reservation,
		isAirbnb,
		hasExistingDocs: documents.uploadedFiles.length > 0,
		onSubmit: handleSubmit,
	});

	// 5. Step navigation — pure validation + advance
	const stepHook = useCheckinStep({
		form,
		isAirbnb,
		totalSteps,
		uploadedFiles: documents.uploadedFiles,
		hasWrittenSignature: signature.hasWrittenSignature,
		savedSignature: signature.savedSignature,
		isLoading,
		step,
		setStep: setStepWithUrl,
		onComplete: () => form.handleSubmit(),
		onAirbnbComplete: handleAirbnbComplete,
		onStepZeroComplete: async (email) => {
			await updateSessionEmailAction(email);
		},
	});

	// 6. Persistence — restore on mount, sync on step
	// Pass setStepRaw (not setStepWithUrl) so restoring from sessionStorage
	// doesn't trigger a URL update that could re-mount the shell.
	useCheckinPersistence({
		form,
		step,
		setStep: setStepRaw,
		reservationId: reservation?.id,
	});

	// Stable pet select options
	const petSelectOptions = useMemo(
		() => petOptions.map((p) => ({ label: p.pet_type, value: p.pet_type })),
		[petOptions],
	);

	return {
		// Navigation
		step,
		totalSteps,
		handleNext: stepHook.handleNext,
		handlePrevious: stepHook.handlePrevious,
		isLoading,
		// Errors
		stepErrors: stepHook.stepErrors,
		clearFieldError: stepHook.clearFieldError,
		submitError,
		// Form
		form,
		// Reservation
		reservation,
		isAirbnb,
		// Signature
		hasWrittenSignature: signature.hasWrittenSignature,
		setHasWrittenSignature: signature.setHasWrittenSignature,
		savedSignature: signature.savedSignature,
		setSavedSignature: signature.setSavedSignature,
		// Documents
		uploadedFiles: documents.uploadedFiles,
		setUploadedFiles: documents.setUploadedFiles,
		// Waiver
		depositWaiverType: waiver.depositWaiverType,
		setDepositWaiverType: waiver.setDepositWaiverType,
		damageWaiver,
		securityDeposit,
		// Options
		petOptions: petSelectOptions,
	};
};

export type CheckinFlowState = ReturnType<typeof useCheckinFlowState>;
