import { formatClock, pluralize } from "@/lib/utils";
import { isNightlyPetFee, isPerPet, isPriced, pastFeeTypes, petsAllowed, PETS_SLUG, petsOnBooking, takenFeeTypes, unitPrice } from "@/modules/catalog/addons";
import type { ApiAddOn, ApiAddOnItem } from "@/modules/catalog/types";
import type { CartLine } from "@/modules/cart/types";
import type { ApiReservation } from "@/modules/reservations/types";
import type { ApiCheckIn, CheckInAnswers, CheckInExtras, ExtraItem, ExtrasOffer, ExtrasSelection, ItemImages, ProtectionImages, ProtectionOption } from "./types";

type StayForExtras = Pick<ApiReservation, "nights" | "check_in" | "check_out" | "listing" | "invoice_items" | "stay_times">;

type SoldOnBooking = Pick<ApiCheckIn, "purchased" | "protection">;

function priced(item: ApiAddOnItem | undefined) {
  return item && isPriced(item) ? { itemId: item.id, price: unitPrice(item) } : null;
}

export function checkInExtras(addOns: ApiAddOn[], reservation: StayForExtras, nightsAdded = 0): CheckInExtras {
  const taken = takenFeeTypes(reservation);
  const past = new Set([...pastFeeTypes(reservation), ...taken]);
  const sellable = addOns.flatMap((addOn) => addOn.items).filter((item) => !taken.has(item.feeType));
  const items = addOns.flatMap((addOn) => addOn.items).filter((item) => !past.has(item.feeType));
  const petItems = petsAllowed(reservation) ? (addOns.find((addOn) => addOn.slug === PETS_SLUG)?.items.filter(isPriced) ?? []) : [];
  const daily = petItems.find(isNightlyPetFee);
  const listed = (feeType: string) => {
    const item = addOns.flatMap((addOn) => addOn.items).find((each) => each.feeType === feeType);
    return item && isPriced(item) ? unitPrice(item) : null;
  };

  return {
    listedPrice: { early_check_in: listed("early_check_in"), late_check_out: listed("late_check_out") },
    earlyCheckIn: priced(sellable.find((item) => item.feeType === "early_check_in")),
    lateCheckOut: priced(sellable.find((item) => item.feeType === "late_check_out")),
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
    standard: { check_in: reservation.stay_times?.check_in_time ?? reservation.listing?.check_in_time ?? null, check_out: reservation.stay_times?.check_out_time ?? reservation.listing?.check_out_time ?? null },
  };
}

export function protectionImages(addOns: ApiAddOn[], options: ProtectionOption[]): ProtectionImages {
  return Object.fromEntries(
    options.flatMap((option) => {
      const addOn = addOns.find((each) => each.items.some((item) => item.id === option.add_on_item_id));
      const image = addOn?.items.find((item) => item.id === option.add_on_item_id)?.imageUrl ?? addOn?.imageUrl;
      return image ? [[option.value, image]] : [];
    }),
  );
}

export function petCount(answers: CheckInAnswers): number {
  return answers.has_pets ? (answers.pets ?? []).filter((pet) => pet.type).length : 0;
}

export function petsToCharge(answers: CheckInAnswers, extras: CheckInExtras, purchased: boolean): number {
  if (!extras.pets) return 0;
  if (!purchased) return petCount(answers);
  return extras.pets.booked > 0 ? Math.max(0, petCount(answers) - extras.pets.booked) : 0;
}

function chosenProtection(answers: CheckInAnswers, checkIn: SoldOnBooking): ProtectionOption | null {
  if (checkIn.protection.covered) return null;
  return checkIn.protection.options.find((each) => each.value === answers.protection) ?? null;
}

export function depositToHold(answers: CheckInAnswers, checkIn: SoldOnBooking): ProtectionOption | null {
  const option = chosenProtection(answers, checkIn);
  return option?.value === "deposit" ? option : null;
}

export function protectionItem(answers: CheckInAnswers, checkIn: SoldOnBooking): ExtraItem | null {
  if (depositToHold(answers, checkIn)) return null;
  const option = chosenProtection(answers, checkIn);
  return option ? { name: option.title, amount: option.amount, line: { itemId: option.add_on_item_id, quantity: null } } : null;
}

export function waiverInstead(checkIn: SoldOnBooking): ExtraItem | null {
  return protectionItem({ protection: "waiver" }, checkIn);
}

function timeDetail(word: string, time: string | null): string | undefined {
  return time ? `${word} ${formatClock(time)}` : undefined;
}

export function extraItems(answers: CheckInAnswers, extras: CheckInExtras, checkIn: SoldOnBooking): ExtraItem[] {
  const items: ExtraItem[] = [];
  const protection = protectionItem(answers, checkIn);
  const pets = petsToCharge(answers, extras, checkIn.purchased.pets);

  if (protection) items.push(protection);
  if (answers.early_check_in && extras.earlyCheckIn && !checkIn.purchased.early_check_in) {
    items.push({ name: "Early check-in", detail: timeDetail("from", extras.times.early_check_in), amount: extras.earlyCheckIn.price, line: { itemId: extras.earlyCheckIn.itemId, quantity: null } });
  }
  if (answers.late_check_out && extras.lateCheckOut && !checkIn.purchased.late_check_out) {
    items.push({ name: "Late check-out", detail: timeDetail("until", extras.times.late_check_out), amount: extras.lateCheckOut.price, line: { itemId: extras.lateCheckOut.itemId, quantity: null } });
  }
  if (pets > 0 && extras.pets) {
    const quantity = pets * extras.nights;
    items.push({
      name: "Pet fee",
      detail: `${pluralize(pets, "pet", "pets")} for ${pluralize(extras.nights, "night", "nights")}`,
      amount: extras.pets.daily.price * quantity,
      line: { itemId: extras.pets.daily.itemId, quantity },
    });
    for (const fee of extras.pets.once) {
      if (checkIn.purchased.pets && !fee.perPet) continue;
      items.push({ name: fee.name, detail: fee.perPet ? `${pluralize(pets, "pet", "pets")}, one time` : "one time", amount: fee.price * (fee.perPet ? pets : 1), line: { itemId: fee.itemId, quantity: fee.perPet ? pets : null } });
    }
  }

  return items;
}

export function itemsTotal(items: ExtraItem[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

export function extrasOffer(extras: CheckInExtras, checkIn: Pick<ApiCheckIn, "protection" | "purchased" | "requirements">): ExtrasOffer {
  const { purchased, requirements } = checkIn;
  const min = purchased.pets ? (extras.pets?.booked ?? 0) : 0;
  const petsForSale = extras.pets !== null && requirements.pets_allowed !== false && !(purchased.pets && min === 0) && requirements.max_pets > min;

  return {
    protection: checkIn.protection.covered ? [] : [...checkIn.protection.options].sort((a, b) => Number(a.refundable) - Number(b.refundable)),
    early_check_in: extras.earlyCheckIn !== null && !purchased.early_check_in && !extras.past.early_check_in,
    late_check_out: extras.lateCheckOut !== null && !purchased.late_check_out && !extras.past.late_check_out,
    pets: petsForSale ? { min, max: requirements.max_pets } : null,
  };
}

export function fitSelection(selection: ExtrasSelection, offer: ExtrasOffer): ExtrasSelection {
  const { min, max } = offer.pets ?? { min: 0, max: 0 };
  const missing = Math.max(0, min - selection.pets.length);

  return {
    protection: offer.protection.some((option) => option.value === selection.protection) ? selection.protection : null,
    early_check_in: selection.early_check_in && offer.early_check_in,
    late_check_out: selection.late_check_out && offer.late_check_out,
    pets: [...selection.pets, ...Array.from({ length: missing }, () => ({ type: null }))].slice(0, max),
  };
}

export function selectedItems(selection: ExtrasSelection, extras: CheckInExtras, checkIn: SoldOnBooking): ExtraItem[] {
  const answers: CheckInAnswers = {
    protection: selection.protection,
    early_check_in: selection.early_check_in,
    late_check_out: selection.late_check_out,
    has_pets: selection.pets.length > 0,
    pets: selection.pets.map((pet) => ({ type: pet.type ?? "Pet" })),
  };
  return extraItems(answers, extras, checkIn);
}

export function changedAnswers(selection: ExtrasSelection, offer: ExtrasOffer): CheckInAnswers {
  return {
    ...(selection.protection ? { protection: selection.protection } : {}),
    ...(offer.early_check_in ? { early_check_in: selection.early_check_in } : {}),
    ...(offer.late_check_out ? { late_check_out: selection.late_check_out } : {}),
    ...(offer.pets ? { has_pets: selection.pets.length > 0, no_pets_confirmed: selection.pets.length === 0, pets: selection.pets } : {}),
  };
}

export function canChangeCheckInItems(checkIn: ApiCheckIn, extras: CheckInExtras): boolean {
  if (checkIn.status !== "submitted" || !checkIn.open || checkIn.form !== "full") return false;
  return depositToHold(checkIn.answers, checkIn) !== null || extraItems(checkIn.answers, extras, checkIn).length > 0;
}

export function checkInItemIds(extras: CheckInExtras, checkIn: SoldOnBooking): Set<string> {
  return new Set(
    [
      waiverInstead(checkIn)?.line.itemId,
      extras.earlyCheckIn?.itemId,
      extras.lateCheckOut?.itemId,
      extras.pets?.daily.itemId,
      ...(extras.pets?.once.map((fee) => fee.itemId) ?? []),
    ].filter((id): id is string => Boolean(id)),
  );
}

export function hasCheckInItems(cartLines: CartLine[], extras: CheckInExtras, checkIn: SoldOnBooking): boolean {
  const ids = checkInItemIds(extras, checkIn);
  return cartLines.some((line) => ids.has(line.itemId));
}

export function startingSelection(cartLines: CartLine[], extras: CheckInExtras, checkIn: ApiCheckIn): ExtrasSelection {
  const { answers } = checkIn;
  const inCart = new Map(cartLines.map((line) => [line.itemId, line.quantity ?? 0]));
  const has = (itemId: string | undefined) => itemId !== undefined && inCart.has(itemId);
  const offer = extrasOffer(extras, checkIn);
  const declared = answers.has_pets ? (answers.pets ?? []) : [];
  const petsInCart = extras.pets ? Math.round((inCart.get(extras.pets.daily.itemId) ?? 0) / extras.nights) : 0;
  const undeclared = Math.max(0, (offer.pets?.min ?? 0) + petsInCart - declared.length);

  return fitSelection(
    {
      protection: has(waiverInstead(checkIn)?.line.itemId) ? "waiver" : (answers.protection ?? checkIn.protection.default),
      early_check_in: Boolean(answers.early_check_in) || has(extras.earlyCheckIn?.itemId),
      late_check_out: Boolean(answers.late_check_out) || has(extras.lateCheckOut?.itemId),
      pets: petsInCart > 0 || declared.length > 0 ? [...declared, ...Array.from({ length: undeclared }, () => ({ type: null }))] : [],
    },
    offer,
  );
}

export function itemImages(addOns: ApiAddOn[], options: ProtectionOption[]): ItemImages {
  const imageOf = (matches: (addOn: ApiAddOn) => boolean) => addOns.find(matches)?.imageUrl ?? undefined;
  const sells = (feeType: string) => (addOn: ApiAddOn) => addOn.items.some((item) => item.feeType === feeType);

  return {
    ...protectionImages(addOns, options),
    pets: imageOf((addOn) => addOn.slug === PETS_SLUG),
    early_check_in: imageOf(sells("early_check_in")),
    late_check_out: imageOf(sells("late_check_out")),
  };
}
