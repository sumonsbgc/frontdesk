"use client";

import { useState, useTransition } from "react";
import type { Reservation } from "@/models/Reservation";
import { Spinner } from "@/modules/shared/components/Spinner";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useExtendStay, type ExtendStayTab } from "../hooks/useExtendStay";
import { submitExtendStayAction } from "../services/submitExtendStay";
import { useModal } from "@/lib/modal/ModalProvider";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
	reservation: Reservation | null;
};

type SelectButtonsProps = {
	offsets: number[];
	selected: number | null;
	isLoading: boolean;
	unit: "night" | "week";
	onSelect: (value: number) => void;
};

type PriceSummaryProps = {
	newCheckout: string;
	nights: number;
	total: number;
	tab: ExtendStayTab;
};

// ─── Main component ───────────────────────────────────────────────────────────

export const ExtendStayModal = ({ reservation }: Props) => {
	const { closeModal } = useModal();
	const es = useExtendStay(reservation);
	const [isPending, startTransition] = useTransition();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const canSubmit = !!es.pricing && !es.isPricingLoading && !isPending;

	const fromDate = es.checkOut
		? new Date(new Date(es.checkOut).setDate(new Date(es.checkOut).getDate() + 1))
		: null;

	const handleSubmit = () => {
		if (!es.newCheckoutDate || !es.pricing || !es.selectedDays) return;
		setSubmitError(null);
		startTransition(async () => {
			const result = await submitExtendStayAction({
				reservationId: es.reservationId,
				confirmationCode: reservation?.confirmationCode ?? "",
				listingId: es.listingId,
				fromDate: es.checkOut,
				toDate: es.newCheckoutDate!,
				amount: es.pricing!,
				nights: es.selectedDays!,
				guestCount: es.guestCount,
				pms_slug: "guesty",
			});
			if (result.success) {
				setSuccess(true);
				setTimeout(closeModal, 2000);
			} else {
				setSubmitError(result.message ?? "Something went wrong.");
			}
		});
	};

	if (success) return <SuccessState newCheckout={es.newCheckoutFormatted} />;

	return (
		<div className="flex flex-col max-h-[88vh]">
			{/* Header */}
			<div className="px-7 pt-8 pb-0">
				<h2 className="text-2xl font-bold text-gray-900 pb-4">Extend Reservation</h2>
				<CheckoutBar
					current={es.currentCheckoutFormatted}
					next={es.newCheckoutFormatted}
				/>
				<TabSwitcher tab={es.tab} onChange={es.setTab} />
			</div>

			{/* Body */}
			<div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
				{(submitError || es.error) && (
					<ErrorBanner message={submitError ?? es.error!} />
				)}

				{es.isLoadingDates ? (
					<LoadingDates />
				) : (
					<>
						<p className="text-lg font-normal text-gray-800">
							How long would you like to extend?
						</p>

						{es.tab === "days" ? (
							<SelectButtons
								offsets={es.availableDayOffsets}
								selected={es.selectedDays}
								isLoading={es.isPricingLoading}
								unit="night"
								onSelect={es.selectDays}
							/>
						) : (
							<SelectButtons
								offsets={es.availableWeekOffsets}
								selected={es.selectedDays ? es.selectedDays / 7 : null}
								isLoading={es.isPricingLoading}
								unit="week"
								onSelect={es.selectWeeks}
							/>
						)}

						{fromDate && (
							<div className="space-y-2">
								<p className="text-sm font-medium text-gray-500">Or pick a specific date</p>
								<DateRangePicker
									from={fromDate}
									to={es.selectedDate ? new Date(es.selectedDate) : undefined}
									disabled={es.unavailableDates.map((d) => new Date(d))}
									onSelect={(date) => es.selectCustomDate(date.toISOString().split("T")[0])}
									className="w-full"
								/>
							</div>
						)}

						{es.isPricingLoading && <PriceLoading />}

						{es.pricing !== null && !es.isPricingLoading && es.newCheckoutFormatted && (
							<PriceSummary
								newCheckout={es.newCheckoutFormatted}
								nights={es.selectedDays!}
								total={es.pricing}
								tab={es.tab}
							/>
						)}
					</>
				)}
			</div>

			{/* Footer */}
			<div className="shrink-0 px-7 py-5 border-t border-gray-100 flex items-center justify-between gap-4 bg-white">
				<button
					type="button"
					onClick={closeModal}
					className="px-6 py-3 rounded-full text-sm font-semibold text-gray-600 border border-gray-300 hover:bg-gray-50 transition-all"
				>
					Cancel
				</button>
				<button
					type="button"
					onClick={handleSubmit}
					disabled={!canSubmit}
					className="flex items-center gap-2.5 px-7 py-3 rounded-full text-sm font-bold text-white bg-brand hover:opacity-90 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none"
				>
					{isPending ? (
						<><Spinner color="white" /><span>Processing…</span></>
					) : (
						<>
							<span>Proceed to Payment</span>
							<ArrowRightIcon />
						</>
					)}
				</button>
			</div>
		</div>
	);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const SuccessState = ({ newCheckout }: { newCheckout: string | null }) => (
	<div className="p-8 sm:p-10 text-center">
		<div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-green-500">
				<path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
			</svg>
		</div>
		<h3 className="text-xl font-bold text-gray-900 mb-2">Stay Extended!</h3>
		<p className="text-gray-500 text-sm">
			Your new checkout date is <strong className="text-gray-800">{newCheckout}</strong>.
		</p>
	</div>
);

const CheckoutBar = ({ current, next }: { current: string; next: string | null }) => (
	<div className="flex flex-wrap items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-6">
		<CalendarIcon className="w-5 h-5 text-brand shrink-0" />
		<div>
			<p className="text-xs text-gray-400 font-medium">Current checkout</p>
			<p className="text-sm font-bold text-gray-800">{current}</p>
		</div>
		{next && (
			<>
				<ArrowRightIcon className="w-4 h-4 text-gray-300 shrink-0" />
				<div>
					<p className="text-xs text-brand font-medium">New checkout</p>
					<p className="text-sm font-bold text-brand">{next}</p>
				</div>
			</>
		)}
	</div>
);

const TabSwitcher = ({ tab, onChange }: { tab: ExtendStayTab; onChange: (t: ExtendStayTab) => void }) => (
	<div className="flex w-full rounded-xl overflow-hidden border border-gray-200 mb-2">
		{(["days", "weeks"] as const).map((t) => (
			<button
				key={t}
				type="button"
				onClick={() => onChange(t)}
				className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
					tab === t ? "bg-brand text-white" : "bg-white text-gray-500 hover:bg-gray-50"
				}`}
			>
				{t === "days" ? "Days" : "Weeks"}
			</button>
		))}
	</div>
);

const SelectButtons = ({ offsets, selected, isLoading, unit, onSelect }: SelectButtonsProps) => {
	if (!offsets.length)
		return <p className="text-sm text-gray-400 italic">No available {unit}s to extend.</p>;

	const gridClass = unit === "night" ? "grid grid-cols-3 sm:grid-cols-6 gap-3" : "flex gap-3 flex-wrap";

	return (
		<div className={gridClass}>
			{offsets.map((value) => {
				const isSelected = selected === value;
				return (
					<button
						key={value}
						type="button"
						onClick={() => onSelect(value)}
						disabled={isLoading && !isSelected}
						className={`relative min-w-[88px] h-[65px] rounded-full text-xl font-medium px-4 py-3 transition-all duration-150 ${
							isSelected
								? "bg-brand text-white border border-brand"
								: "bg-white border border-gray-400 text-[#191516] hover:border-brand hover:bg-brand/5"
						}`}
					>
						{isSelected && isLoading ? (
							<span className="flex items-center justify-center">
								<Spinner color="white" />
							</span>
						) : (
							value
						)}
					</button>
				);
			})}
		</div>
	);
};

const PriceSummary = ({ newCheckout, nights, total, tab }: PriceSummaryProps) => {
	const durationLabel =
		tab === "weeks"
			? `${nights / 7} ${nights / 7 === 1 ? "week" : "weeks"}`
			: `${nights} ${nights === 1 ? "night" : "nights"}`;

	return (
		<div className="slide-up rounded-2xl overflow-hidden border border-gray-200">
			<div className="bg-gray-50 border-b border-gray-200 px-5 py-3">
				<p className="text-xs font-bold uppercase tracking-widest text-gray-400">Price Summary</p>
			</div>
			<div className="bg-white divide-y divide-gray-100">
				<SummaryRow label="New checkout date" value={newCheckout} />
				<SummaryRow label={durationLabel} value={`${nights} nights`} />
				<div className="flex items-center justify-between px-5 py-4">
					<span className="text-base font-bold text-gray-900">Total</span>
					<span className="text-xl font-black text-brand">${total.toFixed(2)}</span>
				</div>
			</div>
		</div>
	);
};

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
	<div className="flex items-center justify-between px-5 py-3.5">
		<span className="text-sm text-gray-500">{label}</span>
		<span className="text-sm font-semibold text-gray-800">{value}</span>
	</div>
);

const ErrorBanner = ({ message }: { message: string }) => (
	<div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
		{message}
	</div>
);

const LoadingDates = () => (
	<div className="flex flex-col items-center justify-center py-16 gap-3">
		<Spinner color="#ff124b" />
		<p className="text-sm text-gray-400">Checking availability…</p>
	</div>
);

const PriceLoading = () => (
	<div className="flex items-center gap-3 bg-gray-50 rounded-xl px-5 py-4">
		<Spinner color="#ff124b" />
		<span className="text-sm text-gray-400">Calculating price…</span>
	</div>
);

// ─── Icons ────────────────────────────────────────────────────────────────────

const CalendarIcon = ({ className }: { className?: string }) => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
		<path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
	</svg>
);

const ArrowRightIcon = ({ className }: { className?: string }) => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className ?? "w-4 h-4"}>
		<path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
	</svg>
);
