import "server-only";

import { callApi } from "@/lib/api/callApi";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { guestApi } from "@/lib/api/guestApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import type { ApiBookingSignedIn, ApiSignedIn } from "../types";

export function sendEmailCode(email: string) {
  return callPmsApi("sendEmailCode", pmsApi.post<PmsEnvelope<null>>("frontdesk/auth/email-code", { email }));
}

export function verifyEmailCode(email: string, code: string) {
  return callPmsApi(
    "verifyEmailCode",
    pmsApi.post<PmsEnvelope<ApiSignedIn>>("frontdesk/auth/email-code/verify", { email, code }),
  );
}

export function signInWithConfirmationCode(confirmationCode: string) {
  return callPmsApi(
    "signInWithConfirmationCode",
    pmsApi.post<PmsEnvelope<ApiBookingSignedIn>>("frontdesk/auth/confirmation-code", {
      confirmation_code: confirmationCode,
    }),
  );
}

export function revokeGuestToken() {
  return callApi("revokeGuestToken", guestApi.post<PmsEnvelope<null>>("frontdesk/auth/logout"));
}
