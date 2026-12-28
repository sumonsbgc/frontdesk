"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { runAction } from "@/lib/api/errors/runAction";
import { PAID_PATH, PROCESSING_PATH } from "@/lib/auth/constants";
import { payByCardAction } from "../actions/payment.actions";
import type { PaymentMode, StartedPayment } from "../types/payment.types";
import { paymentHref } from "../utils/paymentHref";
import { useCardForm } from "./useCardForm";

const OUTCOME_UNKNOWN = new Set<ErrorCode>([
  ErrorCode.NETWORK_ERROR,
  ErrorCode.REQUEST_TIMEOUT,
  ErrorCode.SERVICE_UNAVAILABLE,
  ErrorCode.SERVER_ERROR,
  ErrorCode.INVALID_RESPONSE,
  ErrorCode.UNKNOWN,
]);

const isUnclear = (result: ActionResult<StartedPayment>) => !result.ok && OUTCOME_UNKNOWN.has(result.code);

type CardPaymentInput = {
  code: string;
  mode: PaymentMode;
  quoteId: string | null;
  amount: number;
  currency: string;
};

export function useCardPayment(containerId: string, { code, mode, quoteId, amount, currency }: CardPaymentInput) {
  const router = useRouter();
  const form = useCardForm(containerId, code);
  const isBusy = useRef(false);
  const [isPaying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = (token: string) => runAction(() => payByCardAction({ code, mode, quoteId, amount, token }));

  const charge = async (): Promise<string | null> => {
    const { token, problem } = await form.readCard(amount, currency);
    if (token === null) return problem;

    const first = await send(token);
    const result = isUnclear(first) ? await send(token) : first;

    if (result.ok) {
      router.replace(
        paymentHref(PROCESSING_PATH, {
          paymentId: result.data.paymentId,
          quoteId,
        }),
      );
      return null;
    }
    if (isUnclear(result)) {
      router.replace(paymentHref(PAID_PATH, { paymentId: null, quoteId }));
      return null;
    }
    form.reload();
    return result.message;
  };

  const pay = async () => {
    if (isBusy.current || !form.isReady) return;
    if (!form.isValid) {
      form.showFieldErrors();
      return;
    }

    isBusy.current = true;
    setPaying(true);
    setError(null);
    const failure = await charge();
    if (failure === null) return;

    setError(failure);
    setPaying(false);
    isBusy.current = false;
  };

  return { form, isPaying, error, pay };
}
