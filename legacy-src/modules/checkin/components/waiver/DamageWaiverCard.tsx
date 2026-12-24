"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";

type Props = { flowState: CheckinFlowState };

export const DamageWaiverCard = ({ flowState }: Props) => {
	const { depositWaiverType, setDepositWaiverType, damageWaiver } = flowState;

	const isSelected = depositWaiverType === "damage-waiver";

	return (
		<div
			onClick={() => setDepositWaiverType("damage-waiver")}
			role="radio"
			aria-checked={isSelected}
			tabIndex={0}
			onKeyDown={(e) => e.key === "Enter" && setDepositWaiverType("damage-waiver")}
			className={`relative rounded-xl p-6 cursor-pointer border-2 transition-all duration-200 text-center ${
				isSelected ? "border-brand bg-white shadow-md" : "border-gray-200 bg-white hover:border-brand/50"
			}`}
		>
			{isSelected && (
				<div className="absolute top-3 right-3 flex items-center justify-center w-6 h-6 rounded-full bg-brand">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} className="w-3.5 h-3.5">
						<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
					</svg>
				</div>
			)}

			<div className="flex justify-center mb-4">
				<div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-8 h-8 stroke-brand">
						<path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
					</svg>
				</div>
			</div>

			<p className="text-gray-500 text-sm mb-1">Non-refundable</p>
			<h2 className="text-xl font-bold text-gray-900 mb-2">Damage Waiver</h2>
			<div className="text-3xl font-bold text-gray-900">
				${Number(damageWaiver?.price ?? 0).toFixed(2)}
			</div>
			{damageWaiver && (
				<p className="text-xs text-gray-400 mt-1 leading-relaxed">
					One-time non-refundable protection fee. Covers accidental damages during your stay.
				</p>
			)}
		</div>
	);
};
