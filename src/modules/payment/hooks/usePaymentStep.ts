"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { runAction } from "@/lib/api/errors/runAction";
import { paymentStepAction } from "../actions/payment.actions";
import type { PaymentStep } from "../types/payment.types";
import { isReceived } from "../utils/paymentState";

const ASK_AGAIN_MS = 2500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type PaymentStepInput = {
  code: string;
  paymentId: string;
  receivedHref: string;
  failedHref: string;
};

export function usePaymentStep({ code, paymentId, receivedHref, failedHref }: PaymentStepInput): PaymentStep | null {
  const router = useRouter();
  const [step, setStep] = useState<PaymentStep | null>(null);

  useEffect(() => {
    let active = true;

    const follow = async () => {
      while (active) {
        const result = await runAction(() => paymentStepAction(code, paymentId));
        if (!active) return;

        if (result.ok) {
          setStep(result.data);
          if (isReceived(result.data.state)) return router.replace(receivedHref);
          if (result.data.state === "failed") return router.replace(failedHref);
        }

        await wait(ASK_AGAIN_MS);
      }
    };

    void follow();

    return () => {
      active = false;
    };
  }, [code, paymentId, receivedHref, failedHref, router]);

  return step;
}
