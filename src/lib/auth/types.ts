export type SignInMethod = "email_code" | "reservation_code" | "identity" | "link";

export interface SessionGuest {
  id: string;
  firstName: string | null;
  fullName: string | null;
  email: string | null;
}

export interface SessionScope {
  method: SignInMethod;
  reservation: string | null;
  limited: boolean;
}

export interface GuestSession {
  guest: SessionGuest | null;
  scope: SessionScope;
}

export type PendingSignIn =
  | { kind: "email"; email: string }
  | { kind: "reservation"; confirmationCode: string; maskedEmail: string }
  | { kind: "identity"; confirmationCode: string };
