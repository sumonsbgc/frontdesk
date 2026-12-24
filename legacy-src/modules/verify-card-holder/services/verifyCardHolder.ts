"use server";

import { api } from "@/api/Api";
import { cardHolderSchema } from "../cardHolder.schema";

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/**
 * Add/verify the card-holder contact number.
 * Mirrors legacy POST `/add/card/contact` (FormData: reservation_id, number).
 */
export const verifyCardHolder = async (
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> => {
  const reservationId = String(formData.get("reservation_id") ?? "");
  if (!reservationId) {
    return { success: false, message: "Missing reservation id" };
  }

  const parsed = cardHolderSchema.safeParse({ phone: formData.get("phone") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      errors[key] ??= issue.message;
    }
    return { success: false, errors };
  }

  const payload = new FormData();
  payload.append("reservation_id", reservationId);
  payload.append("number", parsed.data.phone);

  const res = await api.post<{ status: string; message?: string }>(
    "add/card/contact",
    payload,
    { cache: "no-store" },
  );

  if (!res.success) {
    return { success: false, message: res.error ?? "Verification failed" };
  }

  return { success: true, message: "Contact number saved" };
};
