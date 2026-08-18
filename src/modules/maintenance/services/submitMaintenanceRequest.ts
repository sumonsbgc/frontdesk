"use server";

import { cookies } from "next/headers";
import { api } from "@/api/Api";
import { maintenanceSchema } from "../maintenance.schema";

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/**
 * Submit a maintenance / service request.
 * Mirrors the legacy POST `/complain/add` contract:
 *   - reservation_id, pms_slug, category, description, images[]
 */
export const submitMaintenanceRequest = async (
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> => {
  const parsed = maintenanceSchema.safeParse({
    category: formData.get("category"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      errors[key] ??= issue.message;
    }
    return { success: false, errors };
  }

  const cookieStore = await cookies();
  const reservationId = cookieStore.get("activeReservation")?.value;
  if (!reservationId) {
    return { success: false, message: "No active reservation. Please open a reservation first." };
  }

  // Rebuild a clean payload — drop unknown fields but keep uploaded images.
  const payload = new FormData();
  payload.append("reservation_id", reservationId);
  payload.append("pms_slug", "guesty");
  payload.append("category", parsed.data.category);
  payload.append("description", parsed.data.description);

  for (const file of formData.getAll("images")) {
    if (file instanceof File && file.size > 0) {
      payload.append("images[]", file);
    }
  }

  const res = await api.post<{ status: string; message?: string }>(
    "complain/add",
    payload,
    { cache: "no-store" },
  );

  if (!res.success) {
    return { success: false, message: res.error ?? "Failed to submit request" };
  }

  return { success: true, message: "Request submitted" };
};
