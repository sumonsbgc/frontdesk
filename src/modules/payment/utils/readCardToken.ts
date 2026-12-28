const CARD_STEP_LIMIT_MS = 5 * 60 * 1000;

const NOT_READ =
  "Your card was not charged. Check the card details, or try another card.";
const TIMED_OUT =
  "The card check took too long. Your card was not charged. Please try again.";
const BANK_CHECK_CLOSED =
  "Your bank's check was closed before it finished. Your card was not charged. Press Pay to try again.";
const BANK_CHECK_FAILED =
  "Your bank did not approve this card. It was not charged. Try again, or use another card.";

class CardStepTimeout extends Error {
  message = "no answer in time";
}

export type CardReading =
  | { token: string; problem: null }
  | { token: null; problem: string };

function reasonOf(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  return "";
}

function messageFor(error: unknown): string {
  if (error instanceof CardStepTimeout) return TIMED_OUT;
  const reason = reasonOf(error);
  if (/timeout|timed out/i.test(reason)) return TIMED_OUT;
  if (/3ds.*cancel/i.test(reason)) return BANK_CHECK_CLOSED;
  if (/3ds.*fail/i.test(reason)) return BANK_CHECK_FAILED;
  return NOT_READ;
}

const withoutLongNumbers = (text: string): string =>
  text.replace(/\d(?:[ -]?\d){6,}/g, "[number removed]").slice(0, 300);

export async function readCardToken(
  submit: () => Promise<{ _id: string }>,
): Promise<CardReading> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new CardStepTimeout()), CARD_STEP_LIMIT_MS);
  });

  try {
    const card = await Promise.race([submit(), limit]);
    if (!card?._id) return { token: null, problem: NOT_READ };
    return { token: card._id, problem: null };
  } catch (error) {
    console.warn("[card_step]", withoutLongNumbers(reasonOf(error)) || "no reason given");
    return { token: null, problem: messageFor(error) };
  } finally {
    clearTimeout(timer);
  }
}
