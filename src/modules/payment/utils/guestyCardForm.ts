import { loadScript, type GuestyTokenizationV3SubmitPayload, type PaymentMethod } from "@guestyorg/tokenization-js";
import { CARD_FORM_APPEARANCE, CARD_FORM_HINTS } from "./cardFormAppearance";
import { CardFormError } from "./cardFormError";

const OPEN_LIMIT_MS = 20_000;
const NOT_LOADED =
  "The card form could not be loaded. Check your connection, turn off any ad blocker for this page, then try again.";

type CardFormOptions = {
  containerId: string;
  providerId: string;
  nameOnCard: string;
  onValidityChange: (isValid: boolean) => void;
};

export type OpenedCardForm = {
  submit: (payload: GuestyTokenizationV3SubmitPayload) => Promise<PaymentMethod>;
  validate: () => void;
};

let lastStep: Promise<unknown> = Promise.resolve();

function inTurn<T>(step: () => Promise<T>): Promise<T> {
  const result = lastStep.then(step);
  lastStep = result.catch(() => undefined);
  return result;
}

function withinLimit<T>(work: Promise<T>): Promise<T> {
  const limit = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new CardFormError(NOT_LOADED)), OPEN_LIMIT_MS);
  });
  return Promise.race([work, limit]);
}

async function render({ containerId, providerId, nameOnCard, onValidityChange }: CardFormOptions) {
  const sdk = await loadScript<"v3">({ version: "v3" });
  if (!sdk) throw new CardFormError(NOT_LOADED);

  document.getElementById(containerId)?.replaceChildren();
  await sdk.render({
    containerId,
    providerId,
    paymentMethod: "card",
    onStatusChange: onValidityChange,
    initialValues: { nameOnCard, country: { value: "US", label: "United States" } },
    styles: CARD_FORM_APPEARANCE,
    inputsConfig: CARD_FORM_HINTS,
    showSupportedCards: true,
    showNameToggle: false,
    showAddressToggle: false,
    showReuseCheckbox: false,
  });
  return sdk as OpenedCardForm;
}

export function openCardForm(options: CardFormOptions, signal: AbortSignal): Promise<OpenedCardForm | null> {
  return inTurn(async () => {
    if (signal.aborted) return null;
    try {
      return await withinLimit(render(options));
    } catch {
      throw new CardFormError(NOT_LOADED);
    }
  });
}

export function closeCardForm(): Promise<void> {
  return inTurn(async () => {
    try {
      await window.guestyTokenization?.destroy();
    } catch {
      return;
    }
  });
}
