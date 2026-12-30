import "server-only";

import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { toAppError } from "@/lib/api/errors/toAppError";
import type { FailureResponse, ResponseData } from "./core/types/response";
import { settle } from "./settle";

const REJECTED_CLIENT_STATUSES = new Set([401, 403]);
const UNAVAILABLE = "The frontdesk is briefly unavailable. Please try again in a few minutes.";

function toPmsError(failure: FailureResponse): AppError {
  if (!REJECTED_CLIENT_STATUSES.has(failure.status)) return toAppError(failure);
  return new AppError(ErrorCode.SERVICE_UNAVAILABLE, UNAVAILABLE, { status: failure.status, cause: failure.data });
}

export function callPmsApi<T>(
  context: string,
  request: Promise<ResponseData<T>>,
  expectedStatuses?: ReadonlySet<number>,
): Promise<T> {
  return settle(context, request, toPmsError, expectedStatuses);
}
