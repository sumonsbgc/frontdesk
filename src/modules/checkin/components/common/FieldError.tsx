type Props = {
	messages?: string[];
};

export const FieldError = ({ messages }: Props) => {
	if (!messages?.length) return null;
	return (
		<ul className="mt-1 space-y-0.5">
			{messages.map((msg) => (
				<li key={msg} className="text-xs text-brand">
					{msg}
				</li>
			))}
		</ul>
	);
};
