import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError, type ActionResult } from "./AppError";

export function toFailure(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): ActionResult<never> {
  unstable_rethrow(error);
  if (error instanceof AppError) {
    return { ok: false, code: error.code, message: error.userMessage };
  }
  logError("serverAction", error);
  return { ok: false, code: ErrorCode.UNKNOWN, message: fallback };
}

export function toInvalidInput(error: z.ZodError): ActionResult<never> {
  return {
    ok: false,
    code: ErrorCode.VALIDATION_FAILED,
    message: error.issues[0]?.message ?? DEFAULT_ERROR_MESSAGE,
  };
}
