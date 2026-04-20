type Props = {
	label: string;
	onClick: () => void;
	disabled?: boolean;
};

export const AddItemButton = ({ label, onClick, disabled }: Props) => (
	<button
		type="button"
		onClick={onClick}
		disabled={disabled}
		className="flex items-center gap-2 text-sm font-semibold text-brand border border-brand rounded-full px-4 py-2 hover:bg-brand/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2.5}
			className="w-4 h-4"
		>
			<path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
		</svg>
		{label}
	</button>
);
