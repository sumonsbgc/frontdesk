"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError, ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { forgetCart } from "@/lib/auth/guest-session";
import { cartContents, fetchQuote, saveCart } from "@/modules/cart/services/cart.service";
import { holdSecurityDeposit } from "@/modules/deposit/services/deposit.service";
import { getCardSession, getPaymentProgress, startCardPayment } from "../services/payment.service";
import type { CardSession } from "../types/cardForm.types";
import type { PaymentStep, StartedPayment } from "../types/payment.types";
import { isReceived, isRunning, isSettled } from "../utils/paymentState";

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const recordIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "That payment could not be found.");

const chargeSchema = z.object({
  code: codeSchema,
  mode: z.enum(["cart", "balance", "deposit"]),
  quoteId: recordIdSchema.nullable(),
  amount: z.number().positive(),
  token: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,128}$/, "The card could not be read. Check the details and try again.")
    .nullable(),
  key: z.string().regex(/^[a-f0-9]{32}$/),
});

type ChargeInput = z.infer<typeof chargeSchema>;

export async function cardSessionAction(code: string): Promise<ActionResult<CardSession>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    return { ok: true, data: await getCardSession(parsed.data) };
  } catch (error) {
    return toFailure(error);
  }
}

const NEEDS_NEW_PRICE = new Set<ErrorCode>([ErrorCode.CONFLICT, ErrorCode.NOT_FOUND]);

async function repriceOrder(code: string, quoteId: string): Promise<boolean> {
  const [progress, quote] = await Promise.all([getPaymentProgress(code), fetchQuote(code, quoteId)]);
  const isBeingPaid = progress.charge_quote_id === quoteId && isReceived(progress.state);
  if (isRunning(progress.state) || isBeingPaid || quote?.status === "committed") return false;

  if (quote) await saveCart(code, cartContents(quote));
  return true;
}

async function payOrReprice(code: string, charge: Parameters<typeof startCardPayment>[1]): Promise<{ payment_id: string | null; repriced: boolean }> {
  try {
    return { ...(await startCardPayment(code, charge)), repriced: false };
  } catch (error) {
    const isStale = error instanceof AppError && NEEDS_NEW_PRICE.has(error.code);
    if (!isStale || !charge.quoteId || !(await repriceOrder(code, charge.quoteId))) throw error;
    return { payment_id: null, repriced: true };
  }
}

export async function payByCardAction(input: ChargeInput): Promise<ActionResult<StartedPayment>> {
  const parsed = chargeSchema.safeParse(input);
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const { code, mode, token, key, amount, quoteId } = parsed.data;
    const { payment_id: paymentId, repriced } =
      mode === "deposit"
        ? { ...(await holdSecurityDeposit(code, { token, key })), repriced: false }
        : await payOrReprice(code, { token, key, amount, quoteId: mode === "cart" ? quoteId : null });
    if (!paymentId && !repriced) throw new AppError(ErrorCode.INVALID_RESPONSE, "We couldn't see your payment.");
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
    if (isReceived(progress.state) && progress.charge_quote_id) await forgetCart(progress.charge_quote_id);
    if (isReceived(progress.state) || isSettled(progress.state)) revalidatePath(GUEST_HOME_PATH, "layout");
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

export async function findPaymentAction(code: string, quoteId: string | null): Promise<ActionResult<StartedPayment>> {
  const parsed = z.object({ code: codeSchema, quoteId: recordIdSchema.nullable() }).safeParse({ code, quoteId });
  if (!parsed.success) return toInvalidInput(parsed.error);

  try {
    const progress = await getPaymentProgress(parsed.data.code);
    const isThisOrder = (progress.charge_quote_id ?? null) === parsed.data.quoteId;
    const isUnderway = isRunning(progress.state) || isReceived(progress.state);
    return { ok: true, data: { paymentId: isThisOrder && isUnderway ? progress.payment_id : null } };
  } catch (error) {
    return toFailure(error);
  }
}
