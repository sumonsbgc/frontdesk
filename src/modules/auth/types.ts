import type { SignInMethod } from "@/lib/auth/types";

export interface ApiGuest {
  id: string;
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
}

export interface ApiReservationSummary {
  confirmation_code: string;
  status: string;
  check_in: string;
  check_out: string;
  current: boolean;
}

export interface ApiSignedIn {
  token: string;
  token_type: "Bearer";
  expires_at: string;
  guest?: ApiGuest;
  scope: { method: SignInMethod; reservation: string | null; limited: boolean };
  reservations?: ApiReservationSummary[];
}

export interface ApiReservationCodeSent {
  channel: "email" | "identity";
  masked_email: string | null;
  confirmation_code: string;
}
