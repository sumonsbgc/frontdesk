"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { sendMaintenance } from "../services/maintenance.service";

const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 10_485_760;
const PHOTO_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;

const schema = z.object({
  code: z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found."),
  title: z.string().trim().min(1, "Say in a few words what is wrong.").max(120, "Keep the summary under 120 characters."),
  description: z.string().trim().min(1, "Tell us a little more so we send the right person.").max(2000, "Keep the details under 2,000 characters."),
  types: z.array(z.string().regex(/^[a-z_]{2,20}$/)).min(1, "Pick what the problem is about.").max(8),
  roomNumber: z.string().trim().max(40, "The room number is too long."),
});

export async function sendMaintenanceAction(code: string, formData: FormData): Promise<ActionResult<{ message: string }>> {
  const parsed = schema.safeParse({
    code,
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    types: formData.getAll("types").map(String),
    roomNumber: formData.get("room_number") ?? "",
  });
  if (!parsed.success) return toInvalidInput(parsed.error);

  const photos = formData.getAll("photos").filter((photo): photo is File => photo instanceof File && photo.size > 0);
  if (photos.length > MAX_PHOTOS) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: `Add up to ${MAX_PHOTOS} photos.` };
  if (photos.some((photo) => !PHOTO_EXTENSIONS.test(photo.name))) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Add photos as JPG, PNG, WEBP or HEIC." };
  if (photos.some((photo) => photo.size > MAX_PHOTO_BYTES)) return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Each photo must be 10 MB or smaller." };

  try {
    const message = await sendMaintenance(parsed.data.code, { ...parsed.data, photos });
    revalidatePath(`/reservations/${encodeURIComponent(parsed.data.code)}/maintenance`);
    return { ok: true, data: { message } };
  } catch (error) {
    return toFailure(error);
  }
}
