import "server-only";

import { cache } from "react";
import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { pmsApi } from "@/lib/api/pmsApi";
import type { PmsEnvelope } from "@/lib/api/types";
import { forgetCart, getCartId, rememberCart } from "@/lib/auth/guest-session";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiChargeQuote, CartContents, CartLine } from "../types";

const GONE = new Set([404, 410]);

function quotesPath(reservationId: string, quoteId?: string): string {
  const base = `reservations/${encodeURIComponent(reservationId)}/charge-quotes`;
  return quoteId ? `${base}/${encodeURIComponent(quoteId)}` : base;
}

export type ExpiredCart = { quote: ApiChargeQuote | null };

type CartState = { cart: ApiChargeQuote | null; expired: ExpiredCart | null };

export async function fetchQuote(code: string, quoteId: string): Promise<ApiChargeQuote | null> {
  const reservation = await getReservation(code);
  try {
    const { data } = await callPmsApi(
      "getChargeQuote",
      pmsApi.get<PmsEnvelope<ApiChargeQuote>>(quotesPath(reservation.id, quoteId)),
      GONE,
    );
    return data;
  } catch (error) {
    if (error instanceof AppError && error.status !== undefined && GONE.has(error.status)) return null;
    throw error;
  }
}

const getCartState = cache(async (code: string): Promise<CartState> => {
  const quoteId = await getCartId(code);
  if (!quoteId) return { cart: null, expired: null };

  const quote = await fetchQuote(code, quoteId);
  if (quote?.status === "open") return { cart: quote, expired: null };
  if (quote?.status === "committed") return { cart: null, expired: null };
  return { cart: null, expired: { quote } };
});

export async function getCart(code: string): Promise<ApiChargeQuote | null> {
  return (await getCartState(code)).cart;
}

export async function getExpiredCart(code: string): Promise<ExpiredCart | null> {
  return (await getCartState(code)).expired;
}

export function cartContents(cart: ApiChargeQuote | null): CartContents {
  return {
    lines: (cart?.items ?? []).flatMap((item) =>
      item.add_on_item_id ? [{ itemId: item.add_on_item_id, quantity: item.quantity }] : [],
    ),
    checkOut: cart?.pay_later ? null : (cart?.accommodation?.check_out ?? null),
    payLater: Boolean(cart?.pay_later),
  };
}

export function cartCount(cart: ApiChargeQuote | null): number {
  if (!cart) return 0;
  if (cart.pay_later) return 1;
  return cart.items.length + (cart.accommodation ? 1 : 0);
}

const BEING_PAID = "A payment for your order is still being processed. Wait for it to finish before you change the order.";

async function deleteQuote(reservationId: string, quoteId: string): Promise<"deleted" | "locked"> {
  try {
    await callPmsApi("deleteCart", pmsApi.delete<PmsEnvelope<null>>(quotesPath(reservationId, quoteId)));
    return "deleted";
  } catch (error) {
    if (error instanceof AppError && error.status === 404) return "deleted";
    if (error instanceof AppError && error.status === 409) return "locked";
    throw error;
  }
}

async function discardPreviousCart(code: string, reservationId: string, quoteId: string): Promise<void> {
  if ((await deleteQuote(reservationId, quoteId)) === "deleted") return;
  const quote = await fetchQuote(code, quoteId);
  if (quote && quote.status !== "committed") throw new AppError(ErrorCode.CONFLICT, BEING_PAID);
}

export type QuotePreview = { subTotal: number; totalTax: number; dueNow: number };

export async function previewQuote(code: string, lines: CartLine[]): Promise<QuotePreview> {
  const reservation = await getReservation(code);
  const items = lines.map((line) => ({
    type: "add_on",
    addOnItemId: line.itemId,
    ...(line.quantity ? { quantity: line.quantity } : {}),
  }));
  const { data } = await callPmsApi("previewQuote", pmsApi.post<PmsEnvelope<ApiChargeQuote>>(quotesPath(reservation.id), { items }));
  await deleteQuote(reservation.id, data.id).catch(() => undefined);
  return { subTotal: data.totals.sub_total, totalTax: data.totals.total_tax, dueNow: data.totals.due_now };
}

export async function saveCart(
  code: string,
  { lines, checkOut, payLater }: CartContents,
): Promise<ApiChargeQuote | null> {
  const reservation = await getReservation(code);
  const previousId = await getCartId(code);

  if (lines.length === 0 && !checkOut && !payLater) {
    if (previousId) await discardPreviousCart(code, reservation.id, previousId);
    await forgetCart();
    return null;
  }

  const items = payLater
    ? [{ type: "pay_later" }]
    : [
        ...(checkOut ? [{ type: "extend_stay", checkOut }] : []),
        ...lines.map((line) => ({
          type: "add_on",
          addOnItemId: line.itemId,
          ...(line.quantity ? { quantity: line.quantity } : {}),
        })),
      ];
  const { data } = await callPmsApi(
    "saveCart",
    pmsApi.post<PmsEnvelope<ApiChargeQuote>>(quotesPath(reservation.id), { items }),
  );
  if (previousId && previousId !== data.id) {
    try {
      await discardPreviousCart(code, reservation.id, previousId);
    } catch (error) {
      await deleteQuote(reservation.id, data.id).catch(() => undefined);
      throw error;
    }
  }
  await rememberCart(code, data.id);
  return data;
}
