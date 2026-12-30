import "server-only";

import { callPmsApi } from "@/lib/api/callPmsApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import type { PaymentAttempt } from "@/modules/payment/types/payment.types";
import { getReservationId } from "@/modules/reservations/services/reservations.service";
import type { SecurityDeposit } from "../types/deposit.types";

const depositPath = (reservationId: string) => `reservations/${encodeURIComponent(reservationId)}/security-deposit`;

export async function getSecurityDeposit(code: string): Promise<SecurityDeposit> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi("getSecurityDeposit", pmsApi.get<PmsEnvelope<SecurityDeposit>>(depositPath(reservationId)));
  return data;
}

export async function holdSecurityDeposit(code: string, { token, key }: PaymentAttempt): Promise<SecurityDeposit> {
  const reservationId = await getReservationId(code);
  const { data } = await callPmsApi(
    "holdSecurityDeposit",
    pmsApi.post<PmsEnvelope<SecurityDeposit>>(depositPath(reservationId), token ? { token } : {}, {
      headers: { "Idempotency-Key": `frontdesk-${key}` },
    }),
  );
  return data;
}
