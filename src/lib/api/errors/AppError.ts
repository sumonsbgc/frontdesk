import { isTechnicalMessage } from "./isTechnicalMessage";

export const ErrorCode = {
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  DEVICE_NOT_AUTHORIZED: "DEVICE_NOT_AUTHORIZED",
  SESSION_EXPIRED: "SESSION_EXPIRED",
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

interface AppErrorDetails {
  status?: number;
  cause?: unknown;
}

export class AppError extends Error {
  public readonly userMessage: string;
  public readonly status?: number;
  public readonly cause?: unknown;
  public readonly digest: ErrorCode;

  constructor(
    public readonly code: ErrorCode,
    message: string,
    details: AppErrorDetails = {},
  ) {
    super(`[${code}] ${message}`);
    this.name = "AppError";
    this.digest = code;
    this.userMessage = message;
    this.status = details.status;
    this.cause = details.cause;
  }

  static fromHttpStatus(status: number, apiMessage?: string, cause?: unknown): AppError {
    const [code, fallback] = describeStatus(status);
    const useApiMessage = apiMessage && !prefersOwnMessage(status) && !isTechnicalMessage(apiMessage);
    const message = useApiMessage ? apiMessage : fallback;
    return new AppError(code, message, { status, cause });
  }
}

const TOO_MANY_REQUESTS_STATUS = 429;

function isServerFault(status: number): boolean {
  return status >= 500;
}

function prefersOwnMessage(status: number): boolean {
  return isServerFault(status) || status === TOO_MANY_REQUESTS_STATUS;
}

function describeStatus(status: number): [ErrorCode, string] {
  switch (status) {
    case 400:
      return [ErrorCode.BAD_REQUEST, "We couldn't process that request. Please check your details and try again."];
    case 401:
      return [ErrorCode.UNAUTHORIZED, "Your session has ended. Please sign in again."];
    case 403:
      return [ErrorCode.FORBIDDEN, "You don't have permission to do that."];
    case 404:
      return [ErrorCode.NOT_FOUND, "We couldn't find that. It may have been changed or removed. Refresh the page and try again."];
    case 406:
      return [ErrorCode.UNAUTHORIZED, "Your session has ended. Please sign in again."];
    case 408:
    case 504:
      return [ErrorCode.REQUEST_TIMEOUT, "The server took too long to respond. Please try again."];
    case 409:
      return [
        ErrorCode.CONFLICT,
        "Something changed or is still being processed. Refresh the page and check before you try again.",
      ];
    case 410:
      return [ErrorCode.CONFLICT, "This has expired. Refresh the page and try again."];
    case 413:
      return [ErrorCode.VALIDATION_FAILED, "Your upload is too large. Choose a smaller file and try again."];
    case 419:
      return [ErrorCode.SESSION_EXPIRED, "Your session has expired. Please refresh the page and try again."];
    case 422:
      return [
        ErrorCode.VALIDATION_FAILED,
        "Some of the information you entered is invalid. Please check it and try again.",
      ];
    case 429:
      return [ErrorCode.TOO_MANY_REQUESTS, "Too many attempts. Please wait a minute and try again."];
    case 502:
    case 503:
      return [
        ErrorCode.SERVICE_UNAVAILABLE,
        "Our service is temporarily unavailable. Please try again in a few minutes.",
      ];
    default:
      return isServerFault(status)
        ? [ErrorCode.SERVER_ERROR, "Something went wrong on our side. Please try again in a moment."]
        : [ErrorCode.UNKNOWN, DEFAULT_ERROR_MESSAGE];
  }
}

export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; code: ErrorCode; message: string };

function describeCause(cause: unknown): unknown {
  if (cause instanceof Error) return cause.message;
  return cause;
}

function describeForDev(appError: AppError | undefined, error: unknown): string {
  if (!appError) {
    return error instanceof Error ? `${error.name}: ${error.message}` : JSON.stringify(error);
  }
  const cause = describeCause(appError.cause);
  const causeText = cause === undefined ? "" : ` (cause: ${typeof cause === "string" ? cause : JSON.stringify(cause)})`;
  return `${appError.code} ${appError.status ?? ""}: ${appError.userMessage}${causeText}`;
}

export function logError(context: string, error: unknown): void {
  const isDev = process.env.NODE_ENV !== "production";
  const appError = error instanceof AppError ? error : undefined;

  if (isDev) {
    console.error(`[${context}] ${describeForDev(appError, error)}`);
    return;
  }

  console.error(
    JSON.stringify({
      level: "error",
      context,
      message: error instanceof Error ? error.message : String(error),
      code: appError?.code,
      status: appError?.status,
      cause: describeCause(appError?.cause),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    }),
  );
}
