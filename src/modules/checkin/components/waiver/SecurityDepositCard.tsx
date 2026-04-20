"use client";

import { useState } from "react";
import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";

type Props = { flowState: CheckinFlowState };

export const SecurityDepositCard = ({ flowState }: Props) => {
	const { depositWaiverType, setDepositWaiverType, securityDeposit } = flowState;

	const [showModal, setShowModal] = useState(false);
	const isSelected = depositWaiverType === "security-deposit";

	if (!securityDeposit) return null;

	return (
		<>
			<div className="text-center py-2 cursor-pointer relative">
				<p className="text-gray-500 text-sm pb-1">No, I want to pay the refundable</p>
				<button
					type="button"
					onClick={() => setShowModal(true)}
					className={`font-bold text-base transition-colors relative inline-block after:block after:h-px after:bg-brand after:content-[''] ${
						isSelected ? "text-brand" : "text-gray-700 hover:text-brand"
					}`}
				>
					${Number(securityDeposit.price ?? 0).toFixed(2)} Security Deposit
				</button>
				<span className="text-gray-500 text-sm"> instead</span>

				{isSelected && (
					<div className="flex justify-center mt-2">
						<div className="flex items-center justify-center w-5 h-5 rounded-full bg-brand">
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} className="w-3 h-3">
								<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
							</svg>
						</div>
					</div>
				)}
			</div>

			{showModal && (
				<div className="fixed inset-0 z-50 flex items-center justify-center px-4">
					<div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />
					<div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
						<div className="flex justify-center mb-4">
							<div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth={1.5} className="w-8 h-8">
									<path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
								</svg>
							</div>
						</div>
						<h2 className="text-xl font-bold text-gray-900 mb-2">Confirm Refundable Deposit</h2>
						<p className="text-gray-500 text-sm mb-6">
							You are choosing to pay a refundable security deposit of{" "}
							<strong className="text-gray-900">${Number(securityDeposit.price ?? 0).toFixed(2)}</strong>.
							This will be returned after your stay if no damages occur.
						</p>
						<div className="flex flex-col gap-3">
							<button
								type="button"
								onClick={() => { setDepositWaiverType("security-deposit"); setShowModal(false); }}
								className="w-full flex items-center justify-center gap-2 bg-brand text-white font-semibold py-3 rounded-full hover:bg-brand/90 transition-colors"
							>
								Confirm Security Deposit
							</button>
							<button
								type="button"
								onClick={() => setShowModal(false)}
								className="w-full text-sm text-gray-500 hover:text-gray-700 py-2 transition-colors"
							>
								Cancel — keep Damage Waiver
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};
