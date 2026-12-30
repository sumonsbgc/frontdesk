import type { CardPaymentDetails } from "../types/payment.types";
import { chargeCard, type ChargeOutcome } from "./chargeCard";

type PendingCharge = {
  payment: CardPaymentDetails;
  token: string | null;
  outcome: Promise<ChargeOutcome> | null;
  isSettled: boolean;
};

type Order = Pick<CardPaymentDetails, "code" | "quoteId">;

let pending: PendingCharge | null = null;

const isFor = (charge: PendingCharge | null, { code, quoteId }: Order): charge is PendingCharge =>
  charge !== null && charge.payment.code === code && charge.payment.quoteId === quoteId;

export function holdCharge(payment: CardPaymentDetails, token: string | null): void {
  pending = { payment, token, outcome: null, isSettled: false };
}

export function isChargeRunning(order: Order): boolean {
  return isFor(pending, order) && pending.outcome !== null && !pending.isSettled;
}

export function runHeldCharge(order: Order): Promise<ChargeOutcome> | null {
  if (!isFor(pending, order)) return null;
  const charge = pending;
  if (!charge.outcome) {
    const { token } = charge;
    charge.token = null;
    charge.outcome = chargeCard(charge.payment, token).finally(() => {
      charge.isSettled = true;
    });
  }
  return charge.outcome;
}

export function forgetCharge(order: Order): void {
  if (isFor(pending, order)) pending = null;
}
