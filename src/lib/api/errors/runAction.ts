import { unstable_rethrow } from "next/navigation";
import { ErrorCode, type ActionResult } from "./AppError";

const OFFLINE = {
  ok: false as const,
  code: ErrorCode.NETWORK_ERROR,
  message: "We couldn't reach the front desk. Check your connection and try again.",
};

export async function runAction<T>(action: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error);
    return OFFLINE;
  }
}
