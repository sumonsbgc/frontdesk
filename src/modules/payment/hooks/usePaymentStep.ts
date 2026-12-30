"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { PaymentStep } from "../types/payment.types";
import { isReceived } from "../utils/paymentState";
import { useFollowPayment } from "./useFollowPayment";

type PaymentStepInput = {
  code: string;
  paymentId: string;
  receivedHref: string;
  failedHref: string;
};

export function usePaymentStep({ code, paymentId, receivedHref, failedHref }: PaymentStepInput): PaymentStep | null {
  const router = useRouter();
  const onStep = useCallback(
    ({ state }: PaymentStep) => {
      const nextPage = isReceived(state) ? receivedHref : state === "failed" ? failedHref : null;
      if (nextPage) router.replace(nextPage);
      return nextPage !== null;
    },
    [receivedHref, failedHref, router],
  );

  const onLost = useCallback(() => router.replace(receivedHref), [receivedHref, router]);

  return useFollowPayment({ code, paymentId, onStep, onLost });
}
