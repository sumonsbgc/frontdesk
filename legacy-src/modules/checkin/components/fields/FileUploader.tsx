"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { ACCEPTED_FILE_TYPES } from "../../checkin.constants";
import { deleteIdentityDocument, uploadIdentityDocument } from "../../services/documentApi";
import type { UploadedFile } from "../../checkin.types";
import { FieldError } from "../common/FieldError";

const MAX_FILE_SIZE_MB = 10;

type Props = { flowState: CheckinFlowState };

export const FileUploader = ({ flowState }: Props) => {
	const { reservation, uploadedFiles, setUploadedFiles, isLoading, stepErrors, form } = flowState;

	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);
	const [isUploading, setIsUploading] = useState(false);

	const email = form.state.values.email || reservation?.guest?.email || "";
	const reservationId = reservation?.id ?? "";

	const handleFiles = async (files: FileList | null) => {
		if (!files?.length) return;
		setUploadError(null);

		const validFiles: File[] = [];
		for (const file of Array.from(files)) {
			if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
				setUploadError("Invalid file type. Please upload JPG, PNG, PDF or DOCX.");
				return;
			}
			if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
				setUploadError(`File must be under ${MAX_FILE_SIZE_MB}MB.`);
				return;
			}
			validFiles.push(file);
		}

		const pendingFiles: UploadedFile[] = validFiles.map((f) => ({
			uid: `pending-${Date.now()}-${f.name}`,
			name: f.name,
			status: "uploading",
		}));
		setUploadedFiles([...uploadedFiles, ...pendingFiles]);

		try {
			setIsUploading(true);
			const result = await uploadIdentityDocument(reservationId, email, validFiles);

			if (!result) {
				setUploadedFiles(uploadedFiles.filter((f) => f.status !== "uploading"));
				setUploadError("Upload failed. Please try again.");
				return;
			}

			const uploaded: UploadedFile[] = result.data.map((doc) => ({
				uid: doc.id,
				name: doc.title,
				url: doc.temp_file_url,
				docId: doc.id,
				isFileFromURL: true,
				status: "done",
			}));

			setUploadedFiles([...uploadedFiles.filter((f) => f.status !== "uploading"), ...uploaded]);
			form.setFieldValue("isDocumentUploaded", true);
		} catch {
			setUploadedFiles(uploadedFiles.filter((f) => f.status !== "uploading"));
			setUploadError("Upload failed. Please try again.");
		} finally {
			setIsUploading(false);
			if (inputRef.current) inputRef.current.value = "";
		}
	};

	const handleRemove = async (file: UploadedFile) => {
		if (!file.docId) {
			setUploadedFiles(uploadedFiles.filter((f) => f.uid !== file.uid));
			return;
		}
		try {
			setIsUploading(true);
			const ok = await deleteIdentityDocument(file.docId);
			if (ok) {
				const remaining = uploadedFiles.filter((f) => f.uid !== file.uid);
				setUploadedFiles(remaining);
				if (!remaining.length) form.setFieldValue("isDocumentUploaded", false);
			}
		} finally {
			setIsUploading(false);
		}
	};

	const isImage = (file: UploadedFile) =>
		file.url && /\.(jpg|jpeg|png|webp|gif)$/i.test(file.url);

	const busy = isUploading || isLoading;

	return (
		<div className="space-y-4">
			<div
				onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
				onDragLeave={() => setIsDragging(false)}
				onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
				onClick={() => inputRef.current?.click()}
				className={`relative flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-8 cursor-pointer transition-colors ${
					isDragging ? "border-brand bg-brand/5" : "border-gray-300 hover:border-brand hover:bg-gray-50"
				}`}
			>
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10 text-gray-400">
					<path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
				</svg>
				<div className="text-center">
					<p className="text-sm font-semibold text-gray-700">
						{isUploading ? "Uploading..." : "Drop files here or click to browse"}
					</p>
					<p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF, DOCX up to {MAX_FILE_SIZE_MB}MB</p>
				</div>
				<input ref={inputRef} type="file" className="sr-only" multiple accept={ACCEPTED_FILE_TYPES.join(",")} onChange={(e) => handleFiles(e.target.files)} disabled={busy} />
			</div>

			{uploadError && <p className="text-sm text-brand">{uploadError}</p>}
			<FieldError messages={stepErrors["isDocumentUploaded"]} />

			{uploadedFiles.length > 0 && (
				<ul className="space-y-2">
					{uploadedFiles.map((file) => (
						<li key={file.uid} className="flex items-center gap-3 border border-gray-100 rounded-lg p-3 bg-gray-50">
							{file.url && isImage(file) ? (
								<div className="relative w-10 h-10 shrink-0 rounded overflow-hidden bg-gray-200">
									<Image src={file.url} alt={file.name} fill className="object-cover" unoptimized />
								</div>
							) : (
								<div className="flex items-center justify-center w-10 h-10 shrink-0 rounded bg-gray-200 text-gray-500">
									<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
										<path d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625z" />
										<path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" />
									</svg>
								</div>
							)}
							<div className="flex-1 min-w-0">
								<p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
								{file.status === "uploading" && <p className="text-xs text-gray-400">Uploading...</p>}
								{file.status === "done" && <p className="text-xs text-green-600">Uploaded</p>}
							</div>
							<button type="button" onClick={() => handleRemove(file)} disabled={isLoading || file.status === "uploading"} className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40" aria-label="Remove file">
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
									<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};
