import type { CardSession } from "../types/cardForm.types";

const NOT_PAYABLE = "This booking can't be paid by card here. Please call the front desk.";

export function unavailableReason({ state }: CardSession): string | null {
  return state === "failed" ? NOT_PAYABLE : null;
}
