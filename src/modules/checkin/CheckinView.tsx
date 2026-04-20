"use client";

import type { CheckinFlowState } from "./hooks/useCheckinFlowState";
import { CheckinStepper } from "./components/CheckinStepper";
import { CheckinForm } from "./components/CheckinForm";

type Props = {
	flowState: CheckinFlowState;
};

export const CheckinView = ({ flowState }: Props) => {
	const { reservation, submitError } = flowState;

	// Reservation not found
	if (!reservation) {
		return (
			<div className="min-h-screen bg-layout flex items-center justify-center px-4">
				<div className="bg-white rounded-3xl shadow-lg max-w-sm w-full p-10 text-center space-y-4">
					<div className="flex justify-center">
						<div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth={1.5}
								className="w-8 h-8 stroke-brand"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
								/>
							</svg>
						</div>
					</div>
					<h2 className="text-2xl font-bold text-gray-900">
						Reservation Not Found
					</h2>
					<p className="text-gray-500 text-sm">
						We couldn&apos;t find a reservation matching this confirmation code.
						Please double-check and try again.
					</p>
				</div>
			</div>
		);
	}

	// Already checked in
	if (reservation.checkinFormStatus) {
		return (
			<div className="min-h-screen bg-layout flex items-center justify-center px-4">
				<div className="bg-white rounded-3xl shadow-lg max-w-sm w-full p-10 text-center space-y-4">
					<div className="flex justify-center">
						<div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								fill="none"
								stroke="#22c55e"
								strokeWidth={1.5}
								className="w-8 h-8"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.745 3.745 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.745 3.745 0 013.296 1.043 3.745 3.745 0 011.043 3.296A3.745 3.745 0 0121 12z"
								/>
							</svg>
						</div>
					</div>
					<h2 className="text-2xl font-bold text-gray-900">
						Already Checked In
					</h2>
					<p className="text-gray-500 text-sm">
						Your check-in form has already been submitted for this reservation.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-layout">
			<div className="max-w-[880px] mx-auto sm:py-6">
				{/* Sticky header with stepper */}
				<div className="sticky top-[70px] sm:top-[100px] z-20 bg-white/95 backdrop-blur-sm sm:rounded-t-2xl border-b border-gray-100 px-4 sm:px-9 pt-5 pb-4 shadow-sm">
					<div className="mb-4">
						<h1 className="text-xl sm:text-2xl font-bold text-gray-900">
							Check-In Verification
						</h1>
						{reservation.listing?.title && (
							<p className="text-sm text-gray-500 mt-0.5">
								{reservation.listing.title}
							</p>
						)}
					</div>
					<CheckinStepper flowState={flowState} />
				</div>

				{/* Form body */}
				<div className="bg-white sm:rounded-b-2xl px-4 sm:px-9 py-6 min-h-[60vh] shadow-sm">
					{submitError && (
						<div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
							{submitError}
						</div>
					)}
					<CheckinForm flowState={flowState} />
				</div>
			</div>
		</div>
	);
};
