import { unstable_rethrow } from "next/navigation";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError } from "@/lib/api/errors/AppError";
import type { FailureResponse, ResponseData } from "./core/types/response";

const NO_STATUSES: ReadonlySet<number> = new Set();
const EMPTY_ANSWER = "The frontdesk sent an empty answer. Please try again.";

export async function settle<T>(
  context: string,
  request: Promise<ResponseData<T>>,
  toError: (failure: FailureResponse) => AppError,
  expectedStatuses: ReadonlySet<number> = NO_STATUSES,
): Promise<T> {
  try {
    const result = await request;
    if (!result.success) throw toError(result);
    if (result.data === null) throw new AppError(ErrorCode.INVALID_RESPONSE, EMPTY_ANSWER);
    return result.data;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AppError && error.status !== undefined && expectedStatuses.has(error.status)) throw error;
    logError(context, error);
    throw error instanceof AppError ? error : new AppError(ErrorCode.UNKNOWN, DEFAULT_ERROR_MESSAGE, { cause: error });
  }
}
