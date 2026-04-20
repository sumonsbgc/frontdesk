import { InputHTMLAttributes } from "react";
import { FieldError } from "./FieldError";

type Props = InputHTMLAttributes<HTMLInputElement> & {
	label?: string;
	required?: boolean;
	errors?: string[];
	hint?: string;
};

export const InputField = ({
	label,
	required,
	errors,
	hint,
	className,
	id,
	name,
	...props
}: Props) => {
	const fieldId = id ?? name;
	return (
		<div className="w-full">
			{label && (
				<label
					htmlFor={fieldId}
					className="block text-sm font-semibold text-gray-800 mb-2"
				>
					{label}
					{required && <span className="text-brand ml-0.5">*</span>}
				</label>
			)}
			<input
				id={fieldId}
				name={name}
				className={`w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-colors ${className ?? ""}`}
				{...props}
			/>
			{hint && !errors?.length && (
				<p className="text-xs text-gray-500 mt-1">{hint}</p>
			)}
			<FieldError messages={errors} />
		</div>
	);
};
