export type PaymentMode = "cart" | "balance" | "deposit";

export type PayingPhase = "card" | "charge";

export type CardPaymentDetails = {
  code: string;
  mode: PaymentMode;
  quoteId: string | null;
  amount: number;
  currency: string;
};

export type PaymentAttempt = { key: string; token: string | null };

export type PaymentState =
  "awaiting_payment" | "preparing" | "processing" | "action_required" | "paid" | "confirmed" | "failed" | "scheduled" | "held" | "released";

export interface PaymentProgress {
  state: PaymentState;
  payment_id: string | null;
  charge_quote_id?: string | null;
  action_url: string | null;
  taking_long: boolean;
}

export type StartedPayment = { paymentId: string | null };

export type PaymentStep = {
  state: PaymentState;
  actionUrl: string | null;
  takingLong: boolean;
};
