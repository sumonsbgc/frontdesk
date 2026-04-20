"use client";

import { useState } from "react";
import type { Reservation } from "@/models/Reservation";
import type { UploadedFile } from "../checkin.types";

type UseCheckinDocumentsArgs = {
	reservation: Reservation | null;
};

export const useCheckinDocuments = ({
	reservation,
}: UseCheckinDocumentsArgs) => {
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(() => {
		if (!reservation?.identityDocs?.length) return [];
		return reservation.identityDocs.map((doc) => ({
			uid: doc.id,
			name: doc.title,
			url: doc.temp_file_url,
			docId: doc.id,
			isFileFromURL: true,
			status: "done" as const,
		}));
	});

	return { uploadedFiles, setUploadedFiles };
};
