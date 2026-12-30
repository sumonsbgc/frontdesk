import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { runAction } from "@/lib/api/errors/runAction";
import { PAID_PATH, PROCESSING_PATH } from "@/lib/auth/constants";
import { depositHref } from "@/modules/deposit/depositHref";
import { payByCardAction } from "../actions/payment.actions";
import type { CardPaymentDetails, StartedPayment } from "../types/payment.types";
import { newPaymentKey } from "./newPaymentKey";
import { payHref } from "./payHref";
import { paymentHref } from "./paymentHref";

const OUTCOME_UNKNOWN = new Set<ErrorCode>([
  ErrorCode.NETWORK_ERROR,
  ErrorCode.REQUEST_TIMEOUT,
  ErrorCode.SERVICE_UNAVAILABLE,
  ErrorCode.SERVER_ERROR,
  ErrorCode.INVALID_RESPONSE,
  ErrorCode.UNKNOWN,
]);

const isUnclear = (result: ActionResult<StartedPayment>) => !result.ok && OUTCOME_UNKNOWN.has(result.code);

const HOLD_UNCLEAR = "We couldn't confirm the hold. Reload this page to see it before you try again.";

export type ChargeOutcome = { nextPage: string; problem: null } | { nextPage: null; problem: string };

export async function chargeCard(payment: CardPaymentDetails, token: string | null): Promise<ChargeOutcome> {
  const { code, mode, quoteId, amount } = payment;
  const key = newPaymentKey();
  const send = () => runAction(() => payByCardAction({ code, mode, quoteId, amount, token, key }));

  const first = await send();
  const result = isUnclear(first) ? await send() : first;

  if (mode === "deposit") {
    if (result.ok) return { nextPage: depositHref(code), problem: null };
    return { nextPage: null, problem: isUnclear(result) ? HOLD_UNCLEAR : result.message };
  }

  if (result.ok && result.data.paymentId === null) {
    return { nextPage: payHref(code, { orderUpdated: true }), problem: null };
  }
  if (result.ok) {
    return { nextPage: paymentHref(PROCESSING_PATH, { code, paymentId: result.data.paymentId, quoteId }), problem: null };
  }
  if (isUnclear(result)) {
    return { nextPage: paymentHref(PAID_PATH, { code, paymentId: null, quoteId }), problem: null };
  }
  return { nextPage: null, problem: result.message };
}
