import type { PaymentState } from "../types/payment.types";

const RECEIVED: PaymentState[] = ["paid", "confirmed"];
const RUNNING: PaymentState[] = ["preparing", "processing", "action_required"];
const SETTLED_DEPOSIT: PaymentState[] = ["scheduled", "held", "released", "failed"];

export const isSettled = (state: PaymentState): boolean => SETTLED_DEPOSIT.includes(state);
export const isRunning = (state: PaymentState): boolean => RUNNING.includes(state);
export const isReceived = (state: PaymentState): boolean => RECEIVED.includes(state);
