export const ErrorCode = {
  UNAUTHORIZED: "UNAUTHORIZED",
  BAD_REQUEST: "BAD_REQUEST",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  FORBIDDEN: "FORBIDDEN",
  TOO_MANY_REQUESTS: "TOO_MANY_REQUESTS",
  NETWORK_ERROR: "NETWORK_ERROR",
  REQUEST_TIMEOUT: "REQUEST_TIMEOUT",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  INVALID_RESPONSE: "INVALID_RESPONSE",
  SERVER_ERROR: "SERVER_ERROR",
  UNKNOWN: "UNKNOWN",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

const TOO_MANY_REQUESTS_STATUS = 429;

export class AppError extends Error {
  public readonly userMessage: string;
  public readonly status?: number;

  constructor(
    public readonly code: ErrorCode,
    message: string,
    details: { status?: number; cause?: unknown } = {},
  ) {
    super(`[${code}] ${message}`, { cause: details.cause });
    this.name = "AppError";
    this.userMessage = message;
    this.status = details.status;
  }

  static fromHttpStatus(status: number, apiMessage?: string, cause?: unknown): AppError {
    const [code, fallback] = describeStatus(status);
    const prefersOwnMessage = status >= 500 || status === TOO_MANY_REQUESTS_STATUS;
    return new AppError(code, prefersOwnMessage ? fallback : (apiMessage ?? fallback), {
      status,
      cause,
    });
  }
}

function describeStatus(status: number): [ErrorCode, string] {
  switch (status) {
    case 400:
      return [ErrorCode.BAD_REQUEST, "We couldn't process that. Check your details and try again."];
    case 401:
      return [ErrorCode.UNAUTHORIZED, "Your session has ended. Sign in again."];
    case 403:
      return [ErrorCode.FORBIDDEN, "You can't do that with this sign-in."];
    case 404:
      return [ErrorCode.NOT_FOUND, "We couldn't find that booking."];
    case 409:
      return [ErrorCode.CONFLICT, "This changed while you were looking. Refresh and try again."];
    case 422:
      return [ErrorCode.VALIDATION_FAILED, "Some details aren't right. Check them and try again."];
    case 429:
      return [ErrorCode.TOO_MANY_REQUESTS, "Too many attempts. Wait a minute and try again."];
    case 408:
    case 504:
      return [ErrorCode.REQUEST_TIMEOUT, "The server took too long to answer. Try again."];
    case 502:
    case 503:
      return [ErrorCode.SERVICE_UNAVAILABLE, "The frontdesk is briefly unavailable. Try again in a few minutes."];
    default:
      return status >= 500
        ? [ErrorCode.SERVER_ERROR, "Something went wrong on our side. Try again in a moment."]
        : [ErrorCode.UNKNOWN, DEFAULT_ERROR_MESSAGE];
  }
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; code: ErrorCode; message: string };

export function logError(context: string, error: unknown): void {
  const appError = error instanceof AppError ? error : undefined;
  if (process.env.NODE_ENV !== "production") {
    console.error(`[${context}]`, appError ? `${appError.code} ${appError.status ?? ""} ${appError.userMessage}` : error);
    return;
  }
  console.error(
    JSON.stringify({
      level: "error",
      context,
      message: error instanceof Error ? error.message : String(error),
      code: appError?.code,
      status: appError?.status,
      timestamp: new Date().toISOString(),
    }),
  );
}
