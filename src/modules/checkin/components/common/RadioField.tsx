type Props = {
	name: string;
	label: string;
	checked: boolean;
	onChange: () => void;
};

export const RadioField = ({ name, label, checked, onChange }: Props) => (
	<label className="flex items-center gap-2 cursor-pointer">
		<div
			className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
				checked ? "border-brand" : "border-gray-300"
			}`}
		>
			{checked && <div className="w-2.5 h-2.5 rounded-full bg-brand" />}
		</div>
		<input
			type="radio"
			name={name}
			checked={checked}
			onChange={onChange}
			className="sr-only"
		/>
		<span className="text-sm text-gray-700">{label}</span>
	</label>
);
