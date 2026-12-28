"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadScript } from "@guestyorg/tokenization-js";
import { runAction } from "@/lib/api/errors/runAction";
import { cardFormAction } from "../actions/payment.actions";
import type { CardFormSdk, ReadyCardForm } from "../types/cardForm.types";
import { CARD_FORM_APPEARANCE, CARD_FORM_HINTS } from "../utils/cardFormAppearance";
import { readCardToken, type CardReading } from "../utils/readCardToken";

const ASK_AGAIN_MS = 2500;
const ASK_LIMIT = 40;

const NOT_LOADED =
  "The card form could not be loaded. Check your connection, turn off any ad blocker for this page, then try again.";
const TOO_SLOW = "The card form is taking longer than usual to prepare. Try again in a minute.";
const NOT_POSSIBLE = "This booking can't be paid by card here. Please call the front desk.";

async function closeCardForm(sdk: CardFormSdk): Promise<void> {
  try {
    await sdk.destroy();
  } catch {
    return;
  }
}

class FormProblem extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function whenReady(code: string, isActive: () => boolean): Promise<ReadyCardForm | null> {
  for (let attempt = 0; attempt < ASK_LIMIT; attempt++) {
    if (!isActive()) return null;
    const result = await runAction(() => cardFormAction(code));
    if (!result.ok) throw new FormProblem(result.message);
    if (result.data.ready) return result.data as ReadyCardForm;
    if (result.data.state === "failed") throw new FormProblem(NOT_POSSIBLE);
    await wait(ASK_AGAIN_MS);
  }
  throw new FormProblem(TOO_SLOW);
}

export function useCardForm(containerId: string, code: string) {
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<ReadyCardForm | null>(null);
  const [isValid, setValid] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const sdk = useRef<CardFormSdk | null>(null);

  useEffect(() => {
    let active = true;

    const mount = async () => {
      try {
        const details = await whenReady(code, () => active);
        if (!details) return;
        const loaded = await loadScript<"v3">({ version: "v3" });
        if (!active || !loaded) return;

        document.getElementById(containerId)?.replaceChildren();
        await loaded.render({
          containerId,
          providerId: details.provider_id,
          paymentMethod: "card",
          onStatusChange: (valid) => {
            if (active) setValid(valid);
          },
          initialValues: {
            nameOnCard: details.nameOnCard,
            country: { value: "US", label: "United States" },
          },
          styles: CARD_FORM_APPEARANCE,
          inputsConfig: CARD_FORM_HINTS,
          showSupportedCards: true,
          showNameToggle: false,
          showAddressToggle: false,
          showReuseCheckbox: false,
        });

        if (!active) {
          await closeCardForm(loaded);
          return;
        }
        sdk.current = loaded;
        setForm(details);
      } catch (error) {
        if (active) setProblem(error instanceof FormProblem ? error.message : NOT_LOADED);
      }
    };

    void mount();

    return () => {
      active = false;
      if (sdk.current) void closeCardForm(sdk.current);
      sdk.current = null;
    };
  }, [attempt, containerId, code]);

  const reload = useCallback(() => {
    setForm(null);
    setValid(false);
    setProblem(null);
    setAttempt((current) => current + 1);
  }, []);

  const showFieldErrors = useCallback(() => {
    sdk.current?.validate();
  }, []);

  const readCard = useCallback(
    async (amount: number, currency: string): Promise<CardReading> => {
      const mounted = sdk.current;
      if (!mounted || !form) return { token: null, problem: NOT_LOADED };
      return readCardToken(() =>
        mounted.submit({
          amount,
          currency,
          listingId: form.listing_id,
          reservationId: form.reservation_id,
          apiVersion: "v3",
          method: "verify",
        }),
      );
    },
    [form],
  );

  return {
    isReady: form !== null,
    isValid,
    problem,
    reload,
    showFieldErrors,
    readCard,
  };
}
