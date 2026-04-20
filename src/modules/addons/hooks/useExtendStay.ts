"use client";

import { useState, useCallback, useEffect } from "react";
import dayjs from "dayjs";
import type { Reservation } from "@/models/Reservation";
import {
	fetchExtendStayPricing,
	fetchUnavailableDates,
} from "../services/extendStayApi";

export type ExtendStayTab = "days" | "weeks";

type State = {
	tab: ExtendStayTab;
	selectedDays: number | null;
	selectedDate: string | null;
	pricing: number | null;
	isPricingLoading: boolean;
	unavailableDates: string[];
	isLoadingDates: boolean;
	error: string | null;
};

const MAX_LOOK_AHEAD_DAYS = 42; // 6 weeks
const MAX_BUTTONS_DAYS = 6;
const MAX_BUTTONS_WEEKS = 4;

export const useExtendStay = (reservation: Reservation | null) => {
	const checkOut = reservation?.checkOut ?? "";
	const listingId = reservation?.listingId ?? "";
	const reservationId = reservation?.id ?? "";
	const guestCount = reservation?.guestsCount ?? 1;

	const [state, setState] = useState<State>({
		tab: "days",
		selectedDays: null,
		selectedDate: null,
		pricing: null,
		isPricingLoading: false,
		unavailableDates: [],
		isLoadingDates: true,
		error: null,
	});

	// Fetch unavailable dates on mount
	useEffect(() => {
		if (!listingId || !checkOut) return;
		const toDate = dayjs(checkOut).add(MAX_LOOK_AHEAD_DAYS, "day").format("YYYY-MM-DD");
		fetchUnavailableDates({ listingId, pms_slug: "guesty", fromDate: checkOut, toDate }).then(
			(dates) => setState((s) => ({ ...s, unavailableDates: dates, isLoadingDates: false })),
		);
	}, [listingId, checkOut]);

	// Compute which day buttons are available (up to MAX_BUTTONS_DAYS consecutive days after checkout)
	const availableDayOffsets = useCallback((): number[] => {
		const result: number[] = [];
		for (let i = 1; i <= MAX_LOOK_AHEAD_DAYS; i++) {
			const date = dayjs(checkOut).add(i, "day").format("YYYY-MM-DD");
			if (state.unavailableDates.includes(date)) break;
			result.push(i);
			if (result.length >= MAX_BUTTONS_DAYS) break;
		}
		return result;
	}, [checkOut, state.unavailableDates]);

	// Compute which week buttons are available (up to MAX_BUTTONS_WEEKS)
	const availableWeekOffsets = useCallback((): number[] => {
		const result: number[] = [];
		for (let w = 1; w <= MAX_BUTTONS_WEEKS; w++) {
			const days = w * 7;
			// Check all days in this week block are available
			let allClear = true;
			for (let d = 1; d <= days; d++) {
				const date = dayjs(checkOut).add(d, "day").format("YYYY-MM-DD");
				if (state.unavailableDates.includes(date)) { allClear = false; break; }
			}
			if (!allClear) break;
			result.push(w);
		}
		return result;
	}, [checkOut, state.unavailableDates]);

	const loadPricing = useCallback(
		async (toDate: string, days: number) => {
			setState((s) => ({ ...s, isPricingLoading: true, pricing: null, error: null, selectedDate: toDate, selectedDays: days }));
			const price = await fetchExtendStayPricing({
				listingId,
				pms_slug: "guesty",
				guestCount,
				fromDate: checkOut,
				toDate,
				reservationId,
			});
			if (price === null || price <= 0) {
				setState((s) => ({
					...s,
					isPricingLoading: false,
					error: "Pricing unavailable for the selected date. Please try another.",
				}));
			} else {
				setState((s) => ({ ...s, isPricingLoading: false, pricing: price }));
			}
		},
		[listingId, guestCount, checkOut, reservationId],
	);

	const selectDays = useCallback(
		(days: number) => {
			const toDate = dayjs(checkOut).add(days, "day").format("YYYY-MM-DD");
			loadPricing(toDate, days);
		},
		[checkOut, loadPricing],
	);

	const selectWeeks = useCallback(
		(weeks: number) => {
			const days = weeks * 7;
			const toDate = dayjs(checkOut).add(days, "day").format("YYYY-MM-DD");
			loadPricing(toDate, days);
		},
		[checkOut, loadPricing],
	);

	const selectCustomDate = useCallback(
		(date: string) => {
			const days = dayjs(date).diff(dayjs(checkOut), "day");
			if (days <= 0) return;
			loadPricing(date, days);
		},
		[checkOut, loadPricing],
	);

	const setTab = (tab: ExtendStayTab) =>
		setState((s) => ({ ...s, tab, selectedDays: null, selectedDate: null, pricing: null, error: null }));

	const reset = () =>
		setState((s) => ({ ...s, selectedDays: null, selectedDate: null, pricing: null, error: null }));

	const newCheckoutFormatted = state.selectedDate
		? dayjs(state.selectedDate).format("MMMM D, YYYY")
		: null;

	const currentCheckoutFormatted = checkOut
		? dayjs(checkOut).format("MMMM D, YYYY")
		: "";

	return {
		tab: state.tab,
		setTab,
		selectedDays: state.selectedDays,
		selectedDate: state.selectedDate,
		pricing: state.pricing,
		isPricingLoading: state.isPricingLoading,
		unavailableDates: state.unavailableDates,
		isLoadingDates: state.isLoadingDates,
		error: state.error,
		availableDayOffsets: availableDayOffsets(),
		availableWeekOffsets: availableWeekOffsets(),
		selectDays,
		selectWeeks,
		selectCustomDate,
		reset,
		// for submission
		checkOut,
		newCheckoutDate: state.selectedDate,
		listingId,
		reservationId,
		guestCount,
		newCheckoutFormatted,
		currentCheckoutFormatted,
	};
};
