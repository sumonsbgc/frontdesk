"use client";

import { useEffect } from "react";
import type { CheckinFormInstance } from "../checkin.types";

type Args = {
	form: CheckinFormInstance;
	step: number;
	setStep: (step: number) => void;
	reservationId: string | undefined;
};

export const getCheckinStorageKey = (id: string | undefined) =>
	id ? `checkin_${id}` : null;

const safeGet = (key: string): string | null => {
	try {
		return sessionStorage.getItem(key);
	} catch {
		return null;
	}
};

const safeSet = (key: string, value: string): void => {
	try {
		sessionStorage.setItem(key, value);
	} catch {
		/* storage full */
	}
};

/**
 * Handles sessionStorage restore-on-mount and sync-on-step-change.
 * clearPersistence is intentionally NOT returned here — define it at the
 * call site with getCheckinStorageKey() so submit logic has no dep on this hook.
 */
export const useCheckinPersistence = ({
	form,
	step,
	setStep,
	reservationId,
}: Args) => {
	// Restore on mount only
	useEffect(() => {
		const key = getCheckinStorageKey(reservationId);
		if (!key) return;
		const raw = safeGet(key);
		if (!raw) return;
		try {
			const { step: savedStep, values } = JSON.parse(raw);
			if (typeof savedStep === "number") setStep(savedStep);
			if (values && typeof values === "object") {
				Object.entries(values).forEach(([k, v]) => {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					form.setFieldValue(k as any, v as any);
				});
			}
		} catch {
			/* corrupted data */
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Sync on step change
	useEffect(() => {
		const key = getCheckinStorageKey(reservationId);
		if (!key) return;
		safeSet(key, JSON.stringify({ step, values: form.state.values }));
	}, [step, reservationId, form.state.values]);
};
