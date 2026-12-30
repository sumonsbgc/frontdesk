"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PROCESSING_PATH } from "@/lib/auth/constants";
import type { CardReading } from "../types/cardForm.types";
import type { CardPaymentDetails, PayingPhase } from "../types/payment.types";
import { chargeCard } from "../utils/chargeCard";
import { paymentHref } from "../utils/paymentHref";
import { holdCharge, isChargeRunning } from "../utils/pendingCharge";
import { clearRefusal, onRefusalChange, refusalFor } from "../utils/refusedPayment";

type CardPaymentInput = {
  payment: CardPaymentDetails;
  readCard: () => Promise<CardReading>;
  onRefused?: () => void;
};

const noRefusal = () => null;

export function useCardPayment({ payment, readCard, onRefused }: CardPaymentInput) {
  const router = useRouter();
  const attempt = useRef<symbol | null>(null);
  const [phase, setPhase] = useState<PayingPhase | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isLeaving, startLeaving] = useTransition();
  const isDeposit = payment.mode === "deposit";
  const refusal = useSyncExternalStore(onRefusalChange, () => (isDeposit ? null : refusalFor(payment.code)), noRefusal);

  useLayoutEffect(
    () => () => {
      attempt.current = null;
      setPhase(null);
    },
    [],
  );

  const stop = (reason: string | null) => {
    attempt.current = null;
    setProblem(reason);
    setPhase(null);
  };

  const holdDeposit = async (token: string | null) => {
    setPhase("charge");
    const outcome = await chargeCard(payment, token);
    if (outcome.nextPage === null) {
      onRefused?.();
      return stop(outcome.problem);
    }
    const { nextPage } = outcome;
    startLeaving(() => {
      router.replace(nextPage);
      router.refresh();
    });
    stop(null);
  };

  const openProcessing = () =>
    router.replace(paymentHref(PROCESSING_PATH, { code: payment.code, paymentId: null, quoteId: payment.quoteId }));

  const pay = async () => {
    if (attempt.current || isLeaving) return;
    const current = Symbol("payment attempt");
    attempt.current = current;
    setPhase("card");
    setProblem(null);
    clearRefusal();

    if (!isDeposit && isChargeRunning(payment)) return openProcessing();

    const card = await readCard();
    if (attempt.current !== current) return;
    if (card.problem !== null) return stop(card.problem);
    if (isDeposit) return holdDeposit(card.token);

    setPhase("charge");
    holdCharge(payment, card.token);
    openProcessing();
  };

  return { phase: phase ?? (isLeaving ? ("charge" as const) : null), error: problem ?? refusal, pay };
}
