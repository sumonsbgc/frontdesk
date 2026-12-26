import type { ResponseData } from "@/lib/api/type";
import { handleApiError } from "./errors/handleApiError";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError } from "./errors/AppError";

function isNextControlFlow(error: unknown): boolean {
  const digest = (error as { digest?: unknown } | null)?.digest;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_REDIRECT") || digest === "NEXT_NOT_FOUND" || digest.startsWith("NEXT_HTTP_ERROR_FALLBACK"))
  );
}

export async function callApi<TResponse, TResult = TResponse>(
  context: string,
  request: () => Promise<ResponseData<TResponse>>,
  transform?: (data: TResponse) => TResult,
  options?: { redirectOnUnauthorized?: boolean },
): Promise<TResult | undefined> {
  const redirectOnUnauthorized = options?.redirectOnUnauthorized ?? true;

  try {
    const result = await request();

    if (!result.success) {
      handleApiError(result, { redirectOnUnauthorized });
    }
    if (result.data == null) return undefined;

    return transform ? transform(result.data) : (result.data as unknown as TResult);
  } catch (error) {
    if (isNextControlFlow(error)) throw error;

    logError(context, error);
    throw error instanceof AppError ? error : new AppError(ErrorCode.UNKNOWN, DEFAULT_ERROR_MESSAGE, { cause: error });
  }
}
