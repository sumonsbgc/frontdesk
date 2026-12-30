"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { runAction } from "@/lib/api/errors/runAction";
import { PROCESSING_PATH } from "@/lib/auth/constants";
import { findPaymentAction } from "../actions/payment.actions";
import { payHref } from "../utils/payHref";
import { paymentHref } from "../utils/paymentHref";
import { forgetCharge, runHeldCharge } from "../utils/pendingCharge";
import { rememberRefusal } from "../utils/refusedPayment";

const LOOK_AGAIN_MS = 2500;
const MOST_LOOKS = 14;
const NOT_FOUND = "We couldn't find a payment for this order. If you already paid, call the front desk before you pay again.";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function findPayment(code: string, quoteId: string | null, isActive: () => boolean): Promise<string | null> {
  for (let look = 0; look < MOST_LOOKS && isActive(); look += 1) {
    if (look > 0) await wait(LOOK_AGAIN_MS);
    if (!isActive()) return null;
    const result = await runAction(() => findPaymentAction(code, quoteId));
    if (result.ok && result.data.paymentId) return result.data.paymentId;
  }
  return null;
}

export function useStartPayment(code: string, quoteId: string | null): { isLookingUp: boolean } {
  const router = useRouter();
  const [isLookingUp, setLookingUp] = useState(false);

  useEffect(() => {
    let active = true;
    const order = { code, quoteId };

    const returnToForm = (message: string) => {
      rememberRefusal(code, message);
      router.replace(payHref(code));
    };

    const start = async () => {
      const charge = runHeldCharge(order);

      if (charge) {
        const { nextPage, problem } = await charge;
        if (!active) return;
        forgetCharge(order);
        if (nextPage !== null) return router.replace(nextPage);
        return returnToForm(problem);
      }

      setLookingUp(true);
      const paymentId = await findPayment(code, quoteId, () => active);
      if (!active) return;
      if (paymentId) return router.replace(paymentHref(PROCESSING_PATH, { code, paymentId, quoteId }));
      returnToForm(NOT_FOUND);
    };

    void start();

    return () => {
      active = false;
    };
  }, [code, quoteId, router]);

  return { isLookingUp };
}
