import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError, type ActionResult } from "./AppError";

const NOT_FOUND_DIGEST = "NEXT_HTTP_ERROR_FALLBACK;404";
const BOOKING_NOT_FOUND = "We couldn't find that booking on your sign-in. Refresh the page and try again.";

function isNotFound(error: unknown): boolean {
  return (error as { digest?: unknown } | null)?.digest === NOT_FOUND_DIGEST;
}

export function toFailure(error: unknown, fallback: string = DEFAULT_ERROR_MESSAGE): ActionResult<never> {
  if (isNotFound(error)) return { ok: false, code: ErrorCode.NOT_FOUND, message: BOOKING_NOT_FOUND };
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
