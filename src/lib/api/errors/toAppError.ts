import type { FailureResponse } from "@/lib/http/core/types/response";
import { AppError, ErrorCode } from "./AppError";
import { extractApiMessage } from "./extractApiMessage";

type ApiFailure = Omit<FailureResponse, "headers">;

export function toAppError(failure: ApiFailure): AppError {
  const details = { status: failure.status, cause: failure.error };

  switch (failure.kind) {
    case "timeout":
      return new AppError(ErrorCode.REQUEST_TIMEOUT, "The server took too long to respond. Please try again.", details);
    case "network":
      return new AppError(
        ErrorCode.NETWORK_ERROR,
        "We couldn't reach the frontdesk. Please try again in a moment.",
        details,
      );
    case "invalid-response":
      return new AppError(
        ErrorCode.INVALID_RESPONSE,
        "We received an unexpected response from the server. Please try again.",
        {
          status: failure.status,
          cause: failure.data,
        },
      );
    case "http":
      return AppError.fromHttpStatus(failure.status, extractApiMessage(failure.data), failure.data);
  }
}
