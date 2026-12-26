export type SignInMethod = "email_code" | "confirmation_code";

export interface SessionGuest {
  id: string;
  firstName: string | null;
  fullName: string | null;
  email: string | null;
}

export interface SessionScope {
  method: SignInMethod;
  reservation: string | null;
}

export interface GuestSession {
  guest: SessionGuest | null;
  scope: SessionScope;
}

export type PendingSignIn = { kind: "email"; email: string };
