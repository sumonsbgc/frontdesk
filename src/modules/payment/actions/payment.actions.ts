"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { forgetCart } from "@/lib/auth/guest-session";
import { getCardForm, getPaymentProgress, startCardPayment } from "../services/payment.service";
import type { CardFormDetails } from "../types/cardForm.types";
import type { PaymentStep, StartedPayment } from "../types/payment.types";
import { isReceived } from "../utils/paymentState";

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const recordIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That payment could not be found.");

const chargeSchema = z.object({
  code: codeSchema,
  mode: z.enum(["cart", "balance"]),
  quoteId: recordIdSchema.nullable(),
  amount: z.number().positive(),
  token: z.string().regex(/^[A-Za-z0-9_-]{8,128}$/, "The card could not be read. Check the details and try again."),
});

type ChargeInput = z.infer<typeof chargeSchema>;

export async function cardFormAction(code: string): Promise<ActionResult<CardFormDetails>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await getCardForm(parsed.data) };
  } catch (error) {
    return toFailure(error);
  }
}

export async function payByCardAction(input: ChargeInput): Promise<ActionResult<StartedPayment>> {
  const parsed = chargeSchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const { code, mode, token, amount, quoteId } = parsed.data;
    const { payment_id: paymentId } = await startCardPayment(code, {
      token,
      amount,
      quoteId: mode === "cart" ? quoteId : null,
    });
    if (!paymentId) throw new AppError(ErrorCode.INVALID_RESPONSE, "We couldn't see your payment.");
    return { ok: true, data: { paymentId } };
  } catch (error) {
    return toFailure(error);
  }
}

export async function paymentStepAction(code: string, paymentId: string): Promise<ActionResult<PaymentStep>> {
  const parsed = z.object({ code: codeSchema, paymentId: recordIdSchema }).safeParse({ code, paymentId });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const progress = await getPaymentProgress(parsed.data.code, parsed.data.paymentId);
    if (isReceived(progress.state)) {
      await forgetCart();
      revalidatePath(GUEST_HOME_PATH, "layout");
    }
    return {
      ok: true,
      data: {
        state: progress.state,
        actionUrl: progress.action_url,
        takingLong: progress.taking_long,
      },
    };
  } catch (error) {
    return toFailure(error);
  }
}
