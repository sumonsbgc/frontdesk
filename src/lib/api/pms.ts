import "server-only";

import { redirect, unstable_rethrow } from "next/navigation";
import { forgetClientToken, getClientToken } from "@/lib/auth/client-token";
import { EXPIRED_SIGN_OUT_PATH } from "@/lib/auth/constants";
import { getGuestToken } from "@/lib/auth/guest-session";
import { serverConfig } from "@/lib/config/config";
import { AppError, DEFAULT_ERROR_MESSAGE, ErrorCode, logError } from "./errors/AppError";
import { toAppError } from "./errors/toAppError";
import { FetchClient } from "./FetchClient";
import type { PmsEnvelope, ResponseData } from "./type";

const UNAUTHORIZED = 401;

const FIRST_SERVER_STATUS = 500;

const baseUrl = () => serverConfig("PMS_API_BASE_URL");

function isFault(error: unknown): boolean {
  if (!(error instanceof AppError)) return true;
  return error.status === undefined || error.status === 0 || error.status >= FIRST_SERVER_STATUS;
}

export const pmsAsApp = new FetchClient(baseUrl, getClientToken);
export const pmsAsGuest = new FetchClient(baseUrl, getGuestToken);

async function unwrap<T>(context: string, request: () => Promise<ResponseData<PmsEnvelope<T>>>, onUnauthorized: () => Promise<ResponseData<PmsEnvelope<T>>> | never): Promise<PmsEnvelope<T>> {
  try {
    let result = await request();
    if (!result.success && result.status === UNAUTHORIZED) {
      result = await onUnauthorized();
    }
    if (!result.success) throw toAppError(result);
    if (!result.data) {
      throw new AppError(ErrorCode.INVALID_RESPONSE, "The frontdesk sent an empty answer. Try again.");
    }
    return result.data;
  } catch (error) {
    unstable_rethrow(error);
    if (isFault(error)) logError(context, error);
    throw error instanceof AppError ? error : new AppError(ErrorCode.UNKNOWN, DEFAULT_ERROR_MESSAGE, { cause: error });
  }
}

export function callAsApp<T>(context: string, request: () => Promise<ResponseData<PmsEnvelope<T>>>): Promise<PmsEnvelope<T>> {
  return unwrap(context, request, () => {
    forgetClientToken();
    return request();
  });
}

export function callAsGuest<T>(context: string, request: () => Promise<ResponseData<PmsEnvelope<T>>>): Promise<PmsEnvelope<T>> {
  return unwrap(context, request, () => redirect(EXPIRED_SIGN_OUT_PATH));
}
