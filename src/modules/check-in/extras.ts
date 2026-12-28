import { pluralize } from "@/lib/utils";
import { isNightlyPetFee, isPerPet, isPriced, pastFeeTypes, petsAllowed, PETS_SLUG, petsOnBooking, takenFeeTypes, unitPrice } from "@/modules/catalog/addons";
import type { ApiAddOn, ApiAddOnItem } from "@/modules/catalog/types";
import type { ApiReservation } from "@/modules/reservations/types";
import type { ApiCheckIn, CheckInAnswers, CheckInExtras, ExtraItem } from "./types";

type StayForExtras = Pick<ApiReservation, "nights" | "check_in" | "check_out" | "listing" | "invoice_items" | "stay_times">;

type SoldOnBooking = Pick<ApiCheckIn, "purchased" | "protection">;

function priced(item: ApiAddOnItem | undefined) {
  return item && isPriced(item) ? { itemId: item.id, price: unitPrice(item) } : null;
}

export function checkInExtras(addOns: ApiAddOn[], reservation: StayForExtras, nightsAdded = 0): CheckInExtras {
  const taken = takenFeeTypes(reservation);
  const past = new Set([...pastFeeTypes(reservation), ...taken]);
  const items = addOns.flatMap((addOn) => addOn.items).filter((item) => !past.has(item.feeType));
  const petItems = petsAllowed(reservation) ? (addOns.find((addOn) => addOn.slug === PETS_SLUG)?.items.filter(isPriced) ?? []) : [];
  const daily = petItems.find(isNightlyPetFee);

  return {
    earlyCheckIn: priced(items.find((item) => item.feeType === "early_check_in")),
    lateCheckOut: priced(items.find((item) => item.feeType === "late_check_out")),
    pets: daily
      ? {
          daily: { itemId: daily.id, price: unitPrice(daily) },
          once: petItems.filter((item) => item !== daily).map((item) => ({ itemId: item.id, price: unitPrice(item), name: item.name, perPet: isPerPet(item) })),
          booked: petsOnBooking(reservation.invoice_items ?? [], daily, reservation.nights),
        }
      : null,
    nights: Math.max(1, reservation.nights + nightsAdded),
    past: { early_check_in: past.has("early_check_in"), late_check_out: past.has("late_check_out") },
    taken: { early_check_in: taken.has("early_check_in"), late_check_out: taken.has("late_check_out") },
    times: { early_check_in: reservation.stay_times?.early_check_in.time ?? null, late_check_out: reservation.stay_times?.late_check_out.time ?? null },
  };
}

export function petCount(answers: CheckInAnswers): number {
  return answers.has_pets ? (answers.pets ?? []).filter((pet) => pet.type).length : 0;
}

export function petsToCharge(answers: CheckInAnswers, extras: CheckInExtras, purchased: boolean): number {
  if (!extras.pets) return 0;
  if (!purchased) return petCount(answers);
  return extras.pets.booked > 0 ? Math.max(0, petCount(answers) - extras.pets.booked) : 0;
}

export function protectionItem(answers: CheckInAnswers, checkIn: SoldOnBooking): ExtraItem | null {
  if (checkIn.protection.covered) return null;
  const option = checkIn.protection.options.find((each) => each.value === answers.protection);
  return option ? { name: option.title, amount: option.amount, line: { itemId: option.add_on_item_id, quantity: null } } : null;
}

export function extraItems(answers: CheckInAnswers, extras: CheckInExtras, checkIn: SoldOnBooking): ExtraItem[] {
  const items: ExtraItem[] = [];
  const protection = protectionItem(answers, checkIn);
  const pets = petsToCharge(answers, extras, checkIn.purchased.pets);

  if (protection) items.push(protection);
  if (answers.early_check_in && extras.earlyCheckIn && !checkIn.purchased.early_check_in) {
    items.push({ name: "Early check-in", amount: extras.earlyCheckIn.price, line: { itemId: extras.earlyCheckIn.itemId, quantity: null } });
  }
  if (answers.late_check_out && extras.lateCheckOut && !checkIn.purchased.late_check_out) {
    items.push({ name: "Late check-out", amount: extras.lateCheckOut.price, line: { itemId: extras.lateCheckOut.itemId, quantity: null } });
  }
  if (pets > 0 && extras.pets) {
    const quantity = pets * extras.nights;
    items.push({
      name: `Pet fee, ${pluralize(pets, "pet", "pets")} for ${pluralize(extras.nights, "night", "nights")}`,
      amount: extras.pets.daily.price * quantity,
      line: { itemId: extras.pets.daily.itemId, quantity },
    });
    for (const fee of extras.pets.once) {
      if (checkIn.purchased.pets && !fee.perPet) continue;
      items.push({ name: fee.name, amount: fee.price * (fee.perPet ? pets : 1), line: { itemId: fee.itemId, quantity: fee.perPet ? pets : null } });
    }
  }

  return items;
}

export function itemsTotal(items: ExtraItem[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}
