import "server-only";

import { cache } from "react";
import { AppError } from "@/lib/api/errors/AppError";
import { apiV1 } from "@/lib/api/Api";
import { callPmsApi } from "@/lib/api/callPmsApi";
import { envelope } from "@/lib/api/envelope";
import { clientTokenHeaders } from "@/lib/auth/client-token";
import type { PmsEnvelope } from "@/lib/api/type";
import { forgetCart, getCartId, rememberCart } from "@/lib/auth/guest-session";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiChargeQuote, CartContents } from "../types";

const GONE = new Set([404, 410]);

function quotesPath(reservationId: string, quoteId?: string): string {
  const base = `reservations/${encodeURIComponent(reservationId)}/charge-quotes`;
  return quoteId ? `${base}/${encodeURIComponent(quoteId)}` : base;
}

export const getCart = cache(async (code: string): Promise<ApiChargeQuote | null> => {
  const quoteId = await getCartId(code);
  if (!quoteId) return null;

  const reservation = await getReservation(code);
  try {
    const { data } = await envelope(
      callPmsApi("getCart", async () =>
        apiV1.get<PmsEnvelope<ApiChargeQuote>>(quotesPath(reservation.id, quoteId), {
          headers: await clientTokenHeaders(),
        }),
      ),
    );
    return data.status === "open" ? data : null;
  } catch (error) {
    if (error instanceof AppError && error.status !== undefined && GONE.has(error.status)) return null;
    throw error;
  }
});

export async function getQuoteStatus(code: string, quoteId: string): Promise<ApiChargeQuote["status"] | "gone"> {
  const reservation = await getReservation(code);
  try {
    const { data } = await envelope(
      callPmsApi("getQuoteStatus", async () =>
        apiV1.get<PmsEnvelope<ApiChargeQuote>>(quotesPath(reservation.id, quoteId), {
          headers: await clientTokenHeaders(),
        }),
      ),
    );
    return data.status;
  } catch (error) {
    if (error instanceof AppError && error.status !== undefined && GONE.has(error.status)) return "gone";
    throw error;
  }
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
    await envelope(
      callPmsApi("deleteCart", async () =>
        apiV1.delete<PmsEnvelope<null>>(quotesPath(reservationId, quoteId), undefined, {
          headers: await clientTokenHeaders(),
        }),
      ),
    );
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
  const { data } = await envelope(
    callPmsApi("saveCart", async () =>
      apiV1.post<PmsEnvelope<ApiChargeQuote>>(
        quotesPath(reservation.id),
        { items },
        { headers: await clientTokenHeaders() },
      ),
    ),
  );
  await rememberCart(code, data.id);
  if (previousId && previousId !== data.id) await deleteQuote(reservation.id, previousId);
  return data;
}
