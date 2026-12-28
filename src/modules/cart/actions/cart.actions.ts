"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { nightsBetween } from "@/lib/utils";
import { isNightly } from "@/modules/catalog/addons";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import { cartContents, cartCount, getCart, getExpiredCart, saveCart } from "../services/cart.service";
import type { CartContents, CartLine } from "../types";

const MAX_LINES = 10;
const MAX_QUANTITY = 9999;

const codeSchema = z.string().regex(/^[A-Za-z0-9-]{1,32}$/, "That booking could not be found.");
const itemIdSchema = z.string().regex(/^[a-f0-9]{24}$/, "Choose an add-on from the list.");
const checkOutSchema = z.iso.date("Choose a new check-out date from the calendar.");
const linesSchema = z
  .array(z.object({ itemId: itemIdSchema, quantity: z.number().int().min(1).max(MAX_QUANTITY).nullable() }))
  .min(1)
  .max(MAX_LINES);

type CartChange = { count: number };

async function fitNightlyLines(code: string, before: CartContents, after: CartContents): Promise<CartContents> {
  if (before.checkOut === after.checkOut || after.lines.length === 0) return after;

  const [reservation, addOns] = await Promise.all([getReservation(code), getAddOns()]);
  const nightly = new Set(addOns.flatMap((addOn) => addOn.items.filter(isNightly).map((item) => item.id)));
  const nightsOf = ({ checkOut }: CartContents) =>
    Math.max(1, reservation.nights + (checkOut ? nightsBetween(reservation.check_out, checkOut) : 0));
  const from = nightsOf(before);
  const to = nightsOf(after);

  return {
    ...after,
    lines: after.lines.map((line) =>
      line.quantity && nightly.has(line.itemId)
        ? { ...line, quantity: Math.max(1, Math.round(line.quantity / from)) * to }
        : line,
    ),
  };
}

async function change(
  code: string,
  apply: (contents: CartContents) => CartContents,
): Promise<ActionResult<CartChange>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);

  try {
    const before = cartContents(await getCart(parsedCode.data));
    const next = await fitNightlyLines(parsedCode.data, before, apply(before));
    if (next.lines.length > MAX_LINES)
      return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: `Your cart can hold up to ${MAX_LINES} items.` };
    const cart = await saveCart(parsedCode.data, next);
    return { ok: true, data: { count: cartCount(cart) } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
  }
}

export async function addToCart(code: string, lines: CartLine[]): Promise<ActionResult<CartChange>> {
  const parsed = linesSchema.safeParse(lines);
  if (!parsed.success) return toInvalidInput(parsed.error);
  const added = new Map(parsed.data.map((line) => [line.itemId, line]));

  return change(code, (current) => ({
    ...current,
    payLater: false,
    lines: [...current.lines.filter((line) => !added.has(line.itemId)), ...added.values()],
  }));
}

export async function removeFromCart(code: string, itemIds: string[]): Promise<ActionResult<CartChange>> {
  const parsed = z.array(itemIdSchema).min(1).max(MAX_LINES).safeParse(itemIds);
  if (!parsed.success) return toInvalidInput(parsed.error);
  const removed = new Set(parsed.data);

  return change(code, (current) => ({ ...current, lines: current.lines.filter((line) => !removed.has(line.itemId)) }));
}

export async function extendStay(code: string, checkOut: string): Promise<ActionResult<CartChange>> {
  const parsed = checkOutSchema.safeParse(checkOut);
  if (!parsed.success) return toInvalidInput(parsed.error);

  return change(code, (current) => ({ ...current, payLater: false, checkOut: parsed.data }));
}

export async function removeExtension(code: string): Promise<ActionResult<CartChange>> {
  return change(code, (current) => ({ ...current, checkOut: null }));
}

export async function restoreCart(code: string): Promise<ActionResult<CartChange>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);

  try {
    const expired = await getExpiredCart(parsedCode.data);
    if (!expired?.quote)
      return { ok: false, code: ErrorCode.VALIDATION_FAILED, message: "Those items are no longer saved. Add them again from the front desk." };
    const cart = await saveCart(parsedCode.data, cartContents(expired.quote));
    return { ok: true, data: { count: cartCount(cart) } };
  } catch (error) {
    return toFailure(error);
  } finally {
    revalidatePath(GUEST_HOME_PATH, "layout");
    revalidatePath(PAYMENT_PATH);
  }
}

export async function choosePayLater(code: string): Promise<ActionResult<CartChange>> {
  return change(code, () => ({ lines: [], checkOut: null, payLater: true }));
}

export async function removePayLater(code: string): Promise<ActionResult<CartChange>> {
  return change(code, () => ({ lines: [], checkOut: null, payLater: false }));
}
