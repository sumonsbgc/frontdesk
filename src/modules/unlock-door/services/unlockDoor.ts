"use server";

import { api } from "@/api/Api";

type UnlockState = {
  success: boolean;
  message?: string;
};

/**
 * Remote door unlock.
 * Mirrors legacy POST `/remote/lock/door-unlock` (FormData: lock_id).
 */
export const unlockDoor = async (
  _prev: UnlockState,
  formData: FormData,
): Promise<UnlockState> => {
  const lockId = String(formData.get("lock_id") ?? "");
  if (!lockId) return { success: false, message: "Missing lock id" };

  const payload = new FormData();
  payload.append("lock_id", lockId);

  const res = await api.post<{ status: string; message?: string }>(
    "remote/lock/door-unlock",
    payload,
    { cache: "no-store" },
  );

  if (!res.success) {
    return { success: false, message: res.error ?? "Unlock failed" };
  }

  return { success: true, message: "Unlocked" };
};
