import type { CardSession } from "../types/cardForm.types";

const NOT_PAYABLE = "This booking can't be paid by card here. Please call the front desk.";

export function unavailableReason({ state, message }: CardSession): string | null {
  if (state === "blocked") return message ?? NOT_PAYABLE;
  return state === "failed" ? NOT_PAYABLE : null;
}
