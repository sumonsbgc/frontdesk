"use server";

import { z } from "zod";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure } from "@/lib/api/errors/actionResult";
import { unlockDoor } from "../services/doors.service";
import type { UnlockResult } from "../types";

const schema = z.object({
  code: z.string().regex(/^[A-Za-z0-9-]{1,32}$/),
  door: z.string().regex(/^[A-Za-z0-9]{1,32}$/),
});

const NOT_SET_UP = "Door unlocking is not set up yet. Call us and we will let you in.";
const REFUSED = "We could not open this door. Try again, or call us and we will let you in.";

export async function unlockDoorAction(code: string, door: string): Promise<ActionResult<UnlockResult>> {
  const parsed = schema.safeParse({ code, door });
  if (!parsed.success) return { ok: false, code: ErrorCode.BAD_REQUEST, message: "That door could not be found." };

  try {
    return { ok: true, data: await unlockDoor(parsed.data.code, parsed.data.door) };
  } catch (error) {
    if (error instanceof AppError && error.status === 503) return { ok: false, code: ErrorCode.SERVICE_UNAVAILABLE, message: NOT_SET_UP };
    if (error instanceof AppError && error.status === 502) return { ok: false, code: ErrorCode.SERVER_ERROR, message: REFUSED };
    return toFailure(error, REFUSED);
  }
}
