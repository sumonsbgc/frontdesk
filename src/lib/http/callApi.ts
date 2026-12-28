import "server-only";

import { redirect } from "next/navigation";
import type { AppError } from "@/lib/api/errors/AppError";
import { toAppError } from "@/lib/api/errors/toAppError";
import { EXPIRED_SIGN_OUT_PATH } from "@/lib/auth/constants";
import type { FailureResponse, ResponseData } from "./core/types/response";
import { settle } from "./settle";

const UNAUTHORIZED = 401;

function toGuestError(failure: FailureResponse): AppError {
  if (failure.status === UNAUTHORIZED) redirect(EXPIRED_SIGN_OUT_PATH);
  return toAppError(failure);
}

export function callApi<T>(context: string, request: Promise<ResponseData<T>>): Promise<T> {
  return settle(context, request, toGuestError);
}
