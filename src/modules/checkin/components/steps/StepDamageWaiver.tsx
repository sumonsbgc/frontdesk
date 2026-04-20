"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { DamageWaiverCard } from "../waiver/DamageWaiverCard";
import { SecurityDepositCard } from "../waiver/SecurityDepositCard";

type Props = { flowState: CheckinFlowState };

export const StepDamageWaiver = ({ flowState }: Props) => {
	return (
		<div className="flex flex-col items-center justify-center space-y-4 pt-2">
			<div className="mb-6 pb-5 border-b border-gray-100 text-center w-full">
				<h2 className="text-lg font-bold text-gray-900">Security & Protection</h2>
				<p className="text-sm text-gray-500 mt-1">Choose how you&apos;d like to protect the property during your stay</p>
			</div>
			<div className="w-full max-w-md space-y-4">
				<DamageWaiverCard flowState={flowState} />
				<SecurityDepositCard flowState={flowState} />
			</div>
		</div>
	);
};
