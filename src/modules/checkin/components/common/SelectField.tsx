import { FieldError } from "./FieldError";

type Option = { label: string; value: string };

type Props = {
	label?: string;
	options: Option[];
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	errors?: string[];
	required?: boolean;
};

export const SelectField = ({
	label,
	options,
	value,
	onChange,
	placeholder,
	errors,
	required,
}: Props) => (
	<div className="w-full">
		{label && (
			<label className="block text-sm font-semibold text-gray-800 mb-2">
				{label}
				{required && <span className="text-brand ml-0.5">*</span>}
			</label>
		)}
		<select
			value={value}
			onChange={(e) => onChange(e.target.value)}
			className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-colors bg-white"
		>
			{placeholder && (
				<option value="" disabled>
					{placeholder}
				</option>
			)}
			{options.map((opt) => (
				<option key={opt.value} value={opt.value}>
					{opt.label}
				</option>
			))}
		</select>
		<FieldError messages={errors} />
	</div>
);
