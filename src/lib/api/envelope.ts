import type { PmsEnvelope } from "./type";
import { AppError, ErrorCode } from "./errors/AppError";

export async function envelope<T>(call: Promise<PmsEnvelope<T> | undefined>): Promise<PmsEnvelope<T>> {
  const body = await call;
  if (!body) throw new AppError(ErrorCode.INVALID_RESPONSE, "The frontdesk sent an empty answer. Please try again.");
  return body;
}
