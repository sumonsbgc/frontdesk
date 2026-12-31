import { runAction } from "@/lib/api/errors/runAction";
import { cardSessionAction } from "../actions/payment.actions";
import type { CardSession } from "../types/cardForm.types";
import { CardFormError } from "./cardFormError";

const ASK_AGAIN_MS = 1500;
const ASK_LIMIT = 60;

const TOO_SLOW = "Our payment provider is busy right now. You haven't been charged. Please try again in a few minutes.";

const pause = () => new Promise((resolve) => setTimeout(resolve, ASK_AGAIN_MS));

export async function followCardSession(
  code: string,
  signal: AbortSignal,
  onChange: (session: CardSession) => void,
): Promise<void> {
  for (let attempt = 0; attempt < ASK_LIMIT; attempt++) {
    const result = await runAction(() => cardSessionAction(code));
    if (signal.aborted) return;
    if (!result.ok) throw new CardFormError(result.message);
    onChange(result.data);
    if (result.data.state !== "waiting") return;
    await pause();
    if (signal.aborted) return;
  }
  throw new CardFormError(TOO_SLOW);
}
