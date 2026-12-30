"use client";

import { useCallback, useEffect, useState } from "react";
import { cardFormMessage } from "../utils/cardFormError";
import { closeCardForm, openCardForm, type OpenedCardForm } from "../utils/guestyCardForm";

type CardFormInput = {
  containerId: string;
  providerId: string | null;
  nameOnCard: string;
};

export function useCardForm({ containerId, providerId, nameOnCard }: CardFormInput) {
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<OpenedCardForm | null>(null);
  const [isValid, setValid] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!providerId) return;
    const visit = new AbortController();
    const whileOpen = (update: () => void) => !visit.signal.aborted && update();

    openCardForm(
      { containerId, providerId, nameOnCard, onValidityChange: (valid) => whileOpen(() => setValid(valid)) },
      visit.signal,
    ).then(
      (opened) => whileOpen(() => setForm(opened)),
      (error: unknown) => whileOpen(() => setProblem(cardFormMessage(error))),
    );

    return () => {
      visit.abort();
      setForm(null);
      setValid(false);
      void closeCardForm();
    };
  }, [attempt, containerId, providerId, nameOnCard]);

  const reload = useCallback(() => {
    setProblem(null);
    setAttempt((current) => current + 1);
  }, []);

  return { form, isValid, problem, reload };
}
