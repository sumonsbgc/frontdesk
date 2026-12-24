type Props = { onClick: () => void };

export const RemoveItemButton = ({ onClick }: Props) => (
	<button
		type="button"
		onClick={onClick}
		className="text-gray-400 hover:text-brand transition-colors"
		aria-label="Remove"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			className="w-5 h-5"
		>
			<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
		</svg>
	</button>
);
