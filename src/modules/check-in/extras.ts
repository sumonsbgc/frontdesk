import type { CartLine } from "@/modules/cart/types";
import { isPerPet, isPriced, PETS_SLUG, unitPrice } from "@/modules/catalog/addons";
import type { ApiAddOn, ApiAddOnItem } from "@/modules/catalog/types";
import type { ApiCheckIn, CheckInAnswers, CheckInExtras } from "./types";

function priced(item: ApiAddOnItem | undefined) {
  return item && isPriced(item) ? { itemId: item.id, price: unitPrice(item) } : null;
}

export function checkInExtras(addOns: ApiAddOn[], nights: number): CheckInExtras {
  const items = addOns.flatMap((addOn) => addOn.items);
  const petItems = addOns.find((addOn) => addOn.slug === PETS_SLUG)?.items.filter(isPriced) ?? [];
  const daily = petItems.find(isPerPet);

  return {
    earlyCheckIn: priced(items.find((item) => item.feeType === "early_check_in")),
    lateCheckOut: priced(items.find((item) => item.feeType === "late_check_out")),
    pets: daily
      ? {
          daily: { itemId: daily.id, price: unitPrice(daily) },
          once: petItems.filter((item) => item !== daily).map((item) => ({ itemId: item.id, price: unitPrice(item), name: item.name })),
        }
      : null,
    nights: Math.max(1, nights),
  };
}

export function petCount(answers: CheckInAnswers): number {
  return answers.has_pets ? (answers.pets ?? []).filter((pet) => pet.type).length : 0;
}

export function extraLines(answers: CheckInAnswers, extras: CheckInExtras, checkIn: Pick<ApiCheckIn, "purchased" | "protection">): CartLine[] {
  const lines: CartLine[] = [];
  const pets = petCount(answers);

  if (answers.early_check_in && extras.earlyCheckIn && !checkIn.purchased.early_check_in) {
    lines.push({ itemId: extras.earlyCheckIn.itemId, quantity: null });
  }
  if (answers.late_check_out && extras.lateCheckOut && !checkIn.purchased.late_check_out) {
    lines.push({ itemId: extras.lateCheckOut.itemId, quantity: null });
  }
  if (pets > 0 && extras.pets && !checkIn.purchased.pets) {
    lines.push({ itemId: extras.pets.daily.itemId, quantity: pets * extras.nights });
    for (const fee of extras.pets.once) lines.push({ itemId: fee.itemId, quantity: null });
  }

  const protection = checkIn.protection.covered ? null : checkIn.protection.options.find((option) => option.value === answers.protection);
  if (protection) lines.push({ itemId: protection.add_on_item_id, quantity: null });

  return lines;
}

export function extrasTotal(answers: CheckInAnswers, extras: CheckInExtras, checkIn: Pick<ApiCheckIn, "purchased" | "protection">): number {
  const prices = new Map<string, number>();
  if (extras.earlyCheckIn) prices.set(extras.earlyCheckIn.itemId, extras.earlyCheckIn.price);
  if (extras.lateCheckOut) prices.set(extras.lateCheckOut.itemId, extras.lateCheckOut.price);
  if (extras.pets) {
    prices.set(extras.pets.daily.itemId, extras.pets.daily.price);
    for (const fee of extras.pets.once) prices.set(fee.itemId, fee.price);
  }
  for (const option of checkIn.protection.options) prices.set(option.add_on_item_id, option.amount);

  return extraLines(answers, extras, checkIn).reduce((sum, line) => sum + (prices.get(line.itemId) ?? 0) * (line.quantity ?? 1), 0);
}
