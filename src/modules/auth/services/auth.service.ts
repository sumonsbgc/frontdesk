import "server-only";

import { callAsApp, callAsGuest, pmsAsApp, pmsAsGuest } from "@/lib/api/pms";
import type { PmsEnvelope } from "@/lib/api/type";
import type { ApiReservationCodeSent, ApiSignedIn } from "../types";

export function sendEmailCode(email: string) {
  return callAsApp("sendEmailCode", () => pmsAsApp.post<PmsEnvelope<null>>("frontdesk/auth/email-code", { email }));
}

export function verifyEmailCode(email: string, code: string) {
  return callAsApp("verifyEmailCode", () =>
    pmsAsApp.post<PmsEnvelope<ApiSignedIn>>("frontdesk/auth/email-code/verify", { email, code }),
  );
}

export function sendReservationCode(confirmationCode: string) {
  return callAsApp("sendReservationCode", () =>
    pmsAsApp.post<PmsEnvelope<ApiReservationCodeSent>>("frontdesk/auth/reservation-code", {
      confirmation_code: confirmationCode,
    }),
  );
}

export function verifyReservationCode(confirmationCode: string, code: string) {
  return callAsApp("verifyReservationCode", () =>
    pmsAsApp.post<PmsEnvelope<ApiSignedIn>>("frontdesk/auth/reservation-code/verify", {
      confirmation_code: confirmationCode,
      code,
    }),
  );
}

export function verifyIdentity(confirmationCode: string, lastName: string, checkIn: string) {
  return callAsApp("verifyIdentity", () =>
    pmsAsApp.post<PmsEnvelope<ApiSignedIn>>("frontdesk/auth/identity", {
      confirmation_code: confirmationCode,
      last_name: lastName,
      check_in: checkIn,
    }),
  );
}

export function exchangeCheckInLink(token: string) {
  return callAsApp("exchangeCheckInLink", () =>
    pmsAsApp.post<PmsEnvelope<ApiSignedIn>>("frontdesk/auth/link/exchange", { token }),
  );
}

export function revokeGuestToken() {
  return callAsGuest("revokeGuestToken", () => pmsAsGuest.post<PmsEnvelope<null>>("frontdesk/auth/logout"));
}
