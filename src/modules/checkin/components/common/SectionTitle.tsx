type SectionTitleProps = { title: string; className?: string };
type SectionParagraphProps = { text: string };

export const SectionTitle = ({ title, className }: SectionTitleProps) => (
	<h3 className={`text-base font-bold text-gray-800 mt-6 mb-2 ${className ?? ""}`}>
		{title}
	</h3>
);

export const SectionParagraph = ({ text }: SectionParagraphProps) => (
	<p className="text-sm text-gray-500 leading-relaxed">{text}</p>
);

export const RadioGroupTitle = ({ text }: { text: string }) => (
	<p className="text-sm font-semibold text-gray-800">{text}</p>
);

export const Divider = () => <hr className="border-gray-100 my-4" />;
