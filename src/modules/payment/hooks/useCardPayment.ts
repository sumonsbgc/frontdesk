"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { CardReading } from "../types/cardForm.types";
import type { CardPaymentDetails } from "../types/payment.types";
import { chargeCard } from "../utils/chargeCard";

type CardPaymentInput = {
  payment: CardPaymentDetails;
  readCard: () => Promise<CardReading>;
  onRefused?: () => void;
};

export function useCardPayment({ payment, readCard, onRefused }: CardPaymentInput) {
  const router = useRouter();
  const isBusy = useRef(false);
  const [isPaying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(
    () => () => {
      isBusy.current = false;
      setPaying(false);
    },
    [],
  );

  const stop = (problem: string) => {
    setError(problem);
    setPaying(false);
    isBusy.current = false;
  };

  const pay = async () => {
    if (isBusy.current) return;
    isBusy.current = true;
    setPaying(true);
    setError(null);

    const card = await readCard();
    if (card.problem !== null) return stop(card.problem);

    const { nextPage, problem } = await chargeCard(payment, card.token);
    if (nextPage !== null) {
      router.replace(nextPage);
      if (payment.mode === "deposit") router.refresh();
      return;
    }

    onRefused?.();
    stop(problem);
  };

  return { isPaying, error, pay };
}
