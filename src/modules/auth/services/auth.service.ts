import "server-only";

import { apiV1 } from "@/lib/api/Api";
import { callApi } from "@/lib/api/callApi";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { envelope } from "@/lib/api/envelope";
import { clientTokenHeaders } from "@/lib/auth/client-token";
import type { PmsEnvelope } from "@/lib/api/type";
import type { ApiBookingSignedIn, ApiSignedIn } from "../types";

export function sendEmailCode(email: string) {
  return envelope(
    callPmsApi("sendEmailCode", async () =>
      apiV1.post<PmsEnvelope<null>>("frontdesk/auth/email-code", { email }, { headers: await clientTokenHeaders() }),
    ),
  );
}

export function verifyEmailCode(email: string, code: string) {
  return envelope(
    callPmsApi("verifyEmailCode", async () =>
      apiV1.post<PmsEnvelope<ApiSignedIn>>(
        "frontdesk/auth/email-code/verify",
        { email, code },
        { headers: await clientTokenHeaders() },
      ),
    ),
  );
}

export function signInWithConfirmationCode(confirmationCode: string) {
  return envelope(
    callPmsApi("signInWithConfirmationCode", async () =>
      apiV1.post<PmsEnvelope<ApiBookingSignedIn>>(
        "frontdesk/auth/confirmation-code",
        { confirmation_code: confirmationCode },
        { headers: await clientTokenHeaders() },
      ),
    ),
  );
}

export function revokeGuestToken() {
  return envelope(callApi("revokeGuestToken", () => apiV1.post<PmsEnvelope<null>>("frontdesk/auth/logout")));
}
