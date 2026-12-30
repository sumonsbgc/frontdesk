import type { PaymentState } from "@/modules/payment/types/payment.types";

export type SecurityDepositState = Exclude<PaymentState, "awaiting_payment" | "paid" | "confirmed"> | "none" | "on_booking";

export interface SecurityDeposit {
  state: SecurityDepositState;
  payment_id: string | null;
  amount: number | null;
  currency: string;
  holds_at: string;
  releases_at: string;
  message: string | null;
}
