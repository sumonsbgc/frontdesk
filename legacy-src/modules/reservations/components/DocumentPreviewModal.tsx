"use client";

import { FileText, ExternalLink } from "lucide-react";

type Props = {
	title: string;
	url: string;
	mimeType: string;
};

export const DocumentPreviewModal = ({ title, url, mimeType }: Props) => {
	const isImage = mimeType?.startsWith("image/");

	return (
		<div>
			<div className="px-5 py-4 border-b border-gray-100">
				<h3 className="text-base font-bold text-gray-900 truncate pr-6">
					{title}
				</h3>
			</div>

			{isImage ? (
				<div className="flex items-center justify-center bg-gray-50 p-4">
					{/* eslint-disable-next-line @next/next/no-img-element -- lightbox preview of an arbitrary remote file with unknown dimensions; next/image needs a sized/aspect-ratio box, this needs natural sizing instead */}
					<img
						src={url}
						alt={title}
						className="max-w-full max-h-[75vh] w-auto h-auto rounded-lg"
					/>
				</div>
			) : (
				<div className="flex flex-col items-center justify-center gap-3 py-16 px-5 text-center">
					<div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center">
						<FileText className="w-6 h-6 text-gray-400" />
					</div>
					<p className="text-sm text-gray-500">
						Preview isn&apos;t available for this file type.
					</p>
					<a
						href={url}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
					>
						Open in new tab
						<ExternalLink className="w-3.5 h-3.5" />
					</a>
				</div>
			)}
		</div>
	);
};
