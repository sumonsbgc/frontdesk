export interface ApiQuoteItem {
  add_on_item_id: string | null;
  title: string;
  normal_type: string | null;
  second_identifier: string | null;
  quantity: number | null;
  unit_amount: number;
  amount: number;
  taxable: boolean;
  refundable: boolean;
}

export interface ApiQuoteTax {
  title: string;
  normal_type: string | null;
  amount: number;
}

export interface ApiQuoteStay {
  check_out: string;
  nights_added: number;
  amount: number;
}

export interface ApiChargeQuote {
  id: string;
  reservation_id: string;
  status: "open" | "committed" | "expired";
  currency: string;
  expires_at: string;
  items: ApiQuoteItem[];
  taxes: ApiQuoteTax[];
  accommodation: ApiQuoteStay | null;
  totals: { sub_total: number; total_tax: number; discount: number; due_now: number; refund_due: number; pay_later?: number };
  pay_later?: { pay_now: number; pay_later: number; due_on: string } | null;
}

export interface CartLine {
  itemId: string;
  quantity: number | null;
}

export interface CartContents {
  lines: CartLine[];
  checkOut: string | null;
  payLater: boolean;
}

export interface CardPaymentStart {
  payment: { id: string; status: string };
  client_secret: string | null;
  intent_id: string;
  intent_status: string;
  publishable_key: string | null;
  mode: "sandbox" | "live" | null;
}

export interface CardPaymentSession {
  quoteId: string | null;
  clientSecret: string;
  publishableKey: string;
  mode: "sandbox" | "live" | null;
  amount: number;
  currency: string;
}
