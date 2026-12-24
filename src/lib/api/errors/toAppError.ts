import type { FailureResponse } from "../type";
import { AppError, ErrorCode } from "./AppError";

function apiMessage(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const message = (body as { message?: unknown }).message;
  return typeof message === "string" && message.trim() ? message.trim() : undefined;
}

export function toAppError(failure: FailureResponse): AppError {
  const details = { status: failure.status, cause: failure.error };

  switch (failure.kind) {
    case "timeout":
      return new AppError(ErrorCode.REQUEST_TIMEOUT, "The server took too long to answer. Try again.", details);
    case "network":
      return new AppError(ErrorCode.NETWORK_ERROR, "We couldn't reach the frontdesk. Check your connection and try again.", details);
    case "invalid-response":
      return new AppError(ErrorCode.INVALID_RESPONSE, "The frontdesk sent an answer we couldn't read. Try again.", details);
    case "http":
      return AppError.fromHttpStatus(failure.status, apiMessage(failure.data), failure.data);
  }
}
