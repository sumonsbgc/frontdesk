import type { z } from "zod";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError, type ActionResult } from "./AppError";

function isNextControlFlow(error: unknown): boolean {
  const digest = (error as { digest?: string })?.digest;
  return typeof digest === "string" && (digest.startsWith("NEXT_REDIRECT") || digest === "NEXT_NOT_FOUND");
}

export function toFailure(error: unknown, fallback: string = DEFAULT_ERROR_MESSAGE): ActionResult<never> {
  if (isNextControlFlow(error)) throw error;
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
