export type PaymentMode = "cart" | "balance";

export interface CardPaymentStart {
  payment: { id: string; status: string };
  client_secret: string | null;
  intent_id: string;
  intent_status: string;
  publishable_key: string | null;
  mode: "sandbox" | "live" | null;
}

export interface CardPaymentSession {
  paymentId: string;
  quoteId: string | null;
  clientSecret: string;
  publishableKey: string;
  mode: "sandbox" | "live" | null;
  amount: number;
  currency: string;
}
