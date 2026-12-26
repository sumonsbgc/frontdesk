"use server";

import { redirect } from "next/navigation";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { selectReservation } from "@/lib/auth/guest-session";

export async function chooseReservation(form: FormData): Promise<void> {
  await selectReservation(String(form.get("confirmation_code") ?? ""));
  redirect(GUEST_HOME_PATH);
}
