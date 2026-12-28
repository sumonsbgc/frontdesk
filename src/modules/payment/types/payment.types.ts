export type PaymentMode = "cart" | "balance";

export type PaymentState =
  "awaiting_payment" | "preparing" | "processing" | "action_required" | "paid" | "confirmed" | "failed";

export interface PaymentProgress {
  state: PaymentState;
  payment_id: string | null;
  action_url: string | null;
  taking_long: boolean;
}

export type StartedPayment = { paymentId: string };

export type PaymentStep = {
  state: PaymentState;
  actionUrl: string | null;
  takingLong: boolean;
};
