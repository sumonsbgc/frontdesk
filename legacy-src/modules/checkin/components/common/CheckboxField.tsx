import { ReactNode } from "react";

type Props = {
	label: ReactNode;
	checked: boolean;
	onChange: (checked: boolean) => void;
};

export const CheckboxField = ({ label, checked, onChange }: Props) => (
	<label className="flex items-start gap-3 cursor-pointer">
		<div
			className={`mt-0.5 w-5 h-5 shrink-0 rounded border-2 flex items-center justify-center transition-colors ${
				checked ? "border-brand bg-brand" : "border-gray-300 bg-white"
			}`}
			onClick={() => onChange(!checked)}
		>
			{checked && (
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="white"
					strokeWidth={3}
					className="w-3 h-3"
				>
					<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
				</svg>
			)}
		</div>
		<input
			type="checkbox"
			checked={checked}
			onChange={(e) => onChange(e.target.checked)}
			className="sr-only"
		/>
		<span className="text-sm text-gray-700 leading-snug">{label}</span>
	</label>
);
