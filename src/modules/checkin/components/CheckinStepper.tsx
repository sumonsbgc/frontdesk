"use client";

import type { CheckinFlowState } from "../hooks/useCheckinFlowState";
import { CHECKIN_STEPS } from "../checkin.constants";

type Props = {
	flowState: CheckinFlowState;
};

export const CheckinStepper = ({ flowState }: Props) => {
	const { step, totalSteps } = flowState;

	const steps = CHECKIN_STEPS.slice(0, totalSteps);

	return (
		<div className="flex items-center gap-1 w-full">
			{steps.map((s, idx) => {
				const isCompleted = idx < step;
				const isCurrent = idx === step;

				return (
					<div key={s.label} className="flex items-center flex-1">
						<div className="flex flex-col items-center gap-1 flex-1">
							<div
								className={`flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold transition-colors
									${isCompleted
										? "bg-brand text-white"
										: isCurrent
										? "border-2 border-brand text-brand bg-white ring-2 ring-brand ring-offset-2 animate-pulse"
										: "border-2 border-gray-200 text-gray-400 bg-white"
									}`}
							>
								{isCompleted ? (
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth={3}
										className="w-3.5 h-3.5"
									>
										<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
									</svg>
								) : (
									idx + 1
								)}
							</div>
							<span
								className={`text-xs font-semibold ${
									isCurrent ? "text-brand" : isCompleted ? "text-gray-500" : "text-gray-300"
								}`}
							>
								{s.label}
							</span>
						</div>

						{idx < steps.length - 1 && (
							<div
								className={`h-0.5 flex-1 mx-1 rounded transition-colors ${
									idx < step ? "bg-brand" : "bg-gray-200"
								}`}
							/>
						)}
					</div>
				);
			})}
		</div>
	);
};
