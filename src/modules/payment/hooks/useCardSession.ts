"use client";

import { useCallback, useEffect, useState } from "react";
import type { CardSession } from "../types/cardForm.types";
import { cardFormMessage } from "../utils/cardFormError";
import { followCardSession } from "../utils/followCardSession";

export function useCardSession(code: string) {
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState<CardSession | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const visit = new AbortController();

    followCardSession(code, visit.signal, setSession).catch((error: unknown) => {
      if (!visit.signal.aborted) setProblem(cardFormMessage(error));
    });

    return () => visit.abort();
  }, [attempt, code]);

  const retry = useCallback(() => {
    setSession(null);
    setProblem(null);
    setAttempt((current) => current + 1);
  }, []);

  return { session, problem, retry };
}
