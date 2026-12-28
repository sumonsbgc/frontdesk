import "server-only";

import { cache } from "react";
import { AppError } from "@/lib/api/errors/AppError";
import { callPmsApi } from "@/lib/http/callPmsApi";
import { pmsApi } from "@/lib/http/pmsApi";
import type { PmsEnvelope } from "@/lib/http/types";
import { forgetCart, getCartId, rememberCart } from "@/lib/auth/guest-session";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiChargeQuote, CartContents } from "../types";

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

export async function getQuoteStatus(code: string, quoteId: string): Promise<ApiChargeQuote["status"] | "gone"> {
  return (await fetchQuote(code, quoteId))?.status ?? "gone";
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

async function deleteQuote(reservationId: string, quoteId: string): Promise<void> {
  try {
    await callPmsApi("deleteCart", pmsApi.delete<PmsEnvelope<null>>(quotesPath(reservationId, quoteId)));
  } catch (error) {
    if (error instanceof AppError && (error.status === 404 || error.status === 409)) return;
    throw error;
  }
}

export async function saveCart(
  code: string,
  { lines, checkOut, payLater }: CartContents,
): Promise<ApiChargeQuote | null> {
  const reservation = await getReservation(code);
  const previousId = await getCartId(code);

  if (lines.length === 0 && !checkOut && !payLater) {
    if (previousId) await deleteQuote(reservation.id, previousId);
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
  await rememberCart(code, data.id);
  if (previousId && previousId !== data.id) await deleteQuote(reservation.id, previousId);
  return data;
}
