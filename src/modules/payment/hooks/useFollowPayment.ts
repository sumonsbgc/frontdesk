"use client";

import { useEffect, useState } from "react";
import { ErrorCode } from "@/lib/api/errors/AppError";
import { runAction } from "@/lib/api/errors/runAction";
import { paymentStepAction } from "../actions/payment.actions";
import type { PaymentStep } from "../types/payment.types";

const ASK_AGAIN_MS = 2500;
const MOST_FAILURES = 40;
const LOST = new Set<ErrorCode>([ErrorCode.NOT_FOUND, ErrorCode.UNAUTHORIZED, ErrorCode.FORBIDDEN, ErrorCode.VALIDATION_FAILED]);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type FollowPaymentInput = {
  code: string;
  paymentId: string;
  onStep: (step: PaymentStep) => boolean;
  onLost: () => void;
};

export function useFollowPayment({ code, paymentId, onStep, onLost }: FollowPaymentInput): PaymentStep | null {
  const [step, setStep] = useState<PaymentStep | null>(null);

  useEffect(() => {
    let active = true;

    const follow = async () => {
      let failures = 0;

      while (active) {
        const result = await runAction(() => paymentStepAction(code, paymentId));
        if (!active) return;

        if (result.ok) {
          failures = 0;
          setStep(result.data);
          if (onStep(result.data)) return;
        } else {
          failures += 1;
          if (LOST.has(result.code) || failures >= MOST_FAILURES) return onLost();
        }

        await wait(ASK_AGAIN_MS);
      }
    };

    void follow();

    return () => {
      active = false;
    };
  }, [code, paymentId, onStep, onLost]);

  return step;
}
