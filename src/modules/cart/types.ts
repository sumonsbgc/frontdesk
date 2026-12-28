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

export interface ApiQuoteStayItem {
  add_on_item_id: string | null;
  title: string;
  second_identifier: string | null;
  quantity_added: number;
  unit_amount: number;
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
  stay_items?: ApiQuoteStayItem[];
  totals: {
    sub_total: number;
    total_tax: number;
    discount: number;
    due_now: number;
    refund_due: number;
    pay_later?: number;
  };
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
