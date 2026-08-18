"use server";

import { cookies } from "next/headers";
import { api } from "@/api/Api";
import { vehicleSchema } from "../vehicle.schema";

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/**
 * Register a vehicle for the active reservation.
 * Mirrors legacy POST `/car/info/submit` (FormData).
 */
export const registerVehicle = async (
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> => {
  const parsed = vehicleSchema.safeParse({
    vehicle_number: formData.get("vehicle_number"),
    vehicle_type: formData.get("vehicle_type"),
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
    return { success: false, message: "No active reservation found." };
  }

  const payload = new FormData();
  payload.append("reservation_id", reservationId);
  payload.append("vehicle_number", parsed.data.vehicle_number);
  if (parsed.data.vehicle_type) {
    payload.append("vehicle_type", parsed.data.vehicle_type);
  }

  const res = await api.post<{ status: string; message?: string }>(
    "car/info/submit",
    payload,
    { cache: "no-store" },
  );

  if (!res.success) {
    return { success: false, message: res.error ?? "Registration failed" };
  }

  return { success: true, message: "Vehicle registered" };
};
