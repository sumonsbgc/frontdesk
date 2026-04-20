"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { FileUploader } from "../fields/FileUploader";

type Props = { flowState: CheckinFlowState };

export const StepDocumentVerify = ({ flowState }: Props) => {
	return (
		<div className="space-y-4">
			<div className="mb-6 pb-5 border-b border-gray-100">
				<h2 className="text-lg font-bold text-gray-900">Identity Verification</h2>
				<p className="text-sm text-gray-500 mt-1">Upload a valid government-issued photo ID to verify your identity</p>
				<div className="flex flex-wrap gap-2 mt-3">
					{["Passport", "Driver's License", "National ID", "State ID"].map((doc) => (
						<span key={doc} className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">{doc}</span>
					))}
				</div>
			</div>
			<FileUploader flowState={flowState} />
		</div>
	);
};
