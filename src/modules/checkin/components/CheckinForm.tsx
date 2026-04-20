"use client";

import type { CheckinFlowState } from "../hooks/useCheckinFlowState";
import { StepBasicInfo } from "./steps/StepBasicInfo";
import { StepHouseRules } from "./steps/StepHouseRules";
import { StepDocumentVerify } from "./steps/StepDocumentVerify";
import { StepDamageWaiver } from "./steps/StepDamageWaiver";
import { Spinner } from "@/modules/shared/components/Spinner";

const STEP_LABELS: Record<number, string> = {
	0: "Continue",
	1: "Continue",
	2: "Upload & Continue",
	3: "Finish Check-In",
};

type Props = {
	flowState: CheckinFlowState;
};

export const CheckinForm = ({ flowState }: Props) => {
	const { step, totalSteps, handleNext, handlePrevious, isLoading, stepErrors } =
		flowState;

	const label = STEP_LABELS[step] ?? "Continue";

	const errorEntries = Object.entries(stepErrors).filter(
		([, msgs]) => msgs && msgs.length > 0,
	);

	return (
		<div>
			{errorEntries.length > 0 && (
				<div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 space-y-1">
					<p className="font-semibold">Please fix the following before continuing:</p>
					<ul className="list-disc list-inside space-y-0.5">
						{errorEntries.map(([field, msgs]) => (
							<li key={field}>
								<span className="font-medium">{field}:</span>{" "}
								{(msgs as string[]).join(", ")}
							</li>
						))}
					</ul>
				</div>
			)}

			<div key={step} className="step-enter py-4">
				{step === 0 && <StepBasicInfo flowState={flowState} />}
				{step === 1 && <StepHouseRules flowState={flowState} />}
				{step === 2 && <StepDocumentVerify flowState={flowState} />}
				{step === 3 && <StepDamageWaiver flowState={flowState} />}
			</div>

			<div
				className={`flex items-center mt-8 gap-4 ${
					step > 0 ? "justify-between" : "justify-end"
				}`}
			>
				{step > 0 && (
					<button
						type="button"
						onClick={handlePrevious}
						disabled={isLoading}
						className="flex items-center gap-2 cursor-pointer px-5 py-3 rounded-full text-sm font-semibold text-gray-600 border border-gray-300 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={2}
							className="w-4 h-4"
						>
							<path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
						</svg>
						Back
					</button>
				)}

				<button
					type="button"
					onClick={handleNext}
					disabled={isLoading}
					className="flex items-center cursor-pointer gap-2 px-7 py-3 rounded-full text-sm font-bold text-white bg-brand hover:bg-brand/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
				>
					{isLoading ? (
						<>
							<Spinner color="white" />
							Processing...
						</>
					) : (
						<>
							{label}
							{step < totalSteps - 1 && (
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth={2}
									className="w-4 h-4"
								>
									<path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
								</svg>
							)}
						</>
					)}
				</button>
			</div>
		</div>
	);
};
