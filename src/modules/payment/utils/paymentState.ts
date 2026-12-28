import type { PaymentState } from "../types/payment.types";

const RECEIVED: PaymentState[] = ["paid", "confirmed"];

export const isReceived = (state: PaymentState): boolean => RECEIVED.includes(state);
