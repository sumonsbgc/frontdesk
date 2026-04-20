/**
 * Client-side document upload/delete.
 * Uses direct API calls (not server actions) because we need to stream file binary data.
 */

import { api } from "@/api/Api";

type UploadDocResponse = {
	data: Array<{ id: string; temp_file_url: string; title: string }>;
	status: number;
	success: boolean;
	message?: string;
};

type DeleteDocResponse = {
	status: number;
	success: boolean;
	message?: string;
};

export const uploadIdentityDocument = async (
	reservationId: string,
	email: string,
	files: File[]
): Promise<UploadDocResponse | null> => {
	try {
		const formData = new FormData();
		formData.append("reservation_id", reservationId);
		formData.append("email", email);
		files.forEach((file) => {
			formData.append("titles[]", file.name);
			formData.append("files[]", file);
		});

		const res = await api.post<UploadDocResponse>(
			"documents/identity",
			formData
		);
		if (!res.success || !res.data) return null;
		return res.data;
	} catch {
		return null;
	}
};

export const deleteIdentityDocument = async (
	docId: string
): Promise<boolean> => {
	try {
		const res = await api.delete<DeleteDocResponse>(
			`documents/identity/${docId}`
		);
		return !!res.success;
	} catch {
		return false;
	}
};
