"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ErrorCode, type ActionResult } from "@/lib/api/errors/AppError";
import { toFailure, toInvalidInput } from "@/lib/api/errors/actionResult";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { cartContents, cartCount, getCart, saveCart } from "../services/cart.service";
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

async function change(
  code: string,
  apply: (contents: CartContents) => CartContents,
): Promise<ActionResult<CartChange>> {
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedCode.success) return toInvalidInput(parsedCode.error);

  try {
    const next = apply(cartContents(await getCart(parsedCode.data)));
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

export async function choosePayLater(code: string): Promise<ActionResult<CartChange>> {
  return change(code, () => ({ lines: [], checkOut: null, payLater: true }));
}

export async function removePayLater(code: string): Promise<ActionResult<CartChange>> {
  return change(code, () => ({ lines: [], checkOut: null, payLater: false }));
}
