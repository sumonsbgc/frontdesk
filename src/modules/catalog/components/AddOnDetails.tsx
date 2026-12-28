import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { GUEST_HOME_PATH, OVERVIEW_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import type { ApiInvoiceItem } from "@/modules/reservations/types";
import { isNightlyPetFee, isOnBooking, isPerPet, MAX_PETS, PETS_SLUG, petsOnBooking, sellableItems, unitPrice } from "../addons";
import type { ApiAddOn, ApiAddOnItem } from "../types";
import { CartToggle } from "./CartToggle";
import { PetsPicker } from "./PetsPicker";

type AddOnDetailsProps = {
  addOn: ApiAddOn;
  code: string;
  nights: number;
  inCart: Map<string, number | null>;
  booked: Set<string>;
  bookedItems: ApiInvoiceItem[];
  extraNights: number;
};

function Description({ text }: { text: string | null }) {
  if (!text) return null;
  return <p className="text-base leading-[1.6] whitespace-pre-line text-[#1d1d1d] md:text-[17px]">{text}</p>;
}

function ReviewOrder() {
  return (
    <Link href={OVERVIEW_PATH} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:text-brand-deep">
      Review your order
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

function OnBooking() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-console-label uppercase shadow-well">
      <span className="size-2 rounded-full bg-done shadow-pilot-green" aria-hidden />
      <Check className="size-3.5 text-done" aria-hidden />
      On your booking
    </span>
  );
}

function SingleItem({ code, item, inCart, onBooking }: { code: string; item: ApiAddOnItem; inCart: boolean; onBooking: boolean }) {
  return (
    <>
      <p className="font-display text-[40px] leading-none font-bold tracking-[-0.02em] text-ink tabular-nums">{formatMoney(unitPrice(item))}</p>
      <div className="flex flex-wrap items-center gap-4">
        {onBooking ? <OnBooking /> : <CartToggle code={code} lines={[{ itemId: item.id, quantity: null }]} inCart={inCart} />}
        {inCart ? <ReviewOrder /> : null}
      </div>
    </>
  );
}

function ItemList({ code, items, inCart, booked }: { code: string; items: ApiAddOnItem[]; inCart: Map<string, number | null>; booked: Set<string> }) {
  return (
    <>
      <ul className="flex flex-col divide-y divide-white/70 overflow-hidden rounded-[20px] bg-console shadow-well">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{item.name}</p>
              <p className="text-[14px] font-bold text-ink-soft tabular-nums">{formatMoney(unitPrice(item))}</p>
              {item.description ? <p className="mt-0.5 text-[13px] text-console-label">{item.description}</p> : null}
            </div>
            {isOnBooking(item, booked) ? (
              <OnBooking />
            ) : (
              <CartToggle code={code} lines={[{ itemId: item.id, quantity: null }]} inCart={inCart.has(item.id)} addLabel="Add" size="sm" />
            )}
          </li>
        ))}
      </ul>
      {items.some((item) => inCart.has(item.id)) ? <ReviewOrder /> : null}
    </>
  );
}

function Pets({
  code,
  nights,
  items,
  inCart,
  booked,
  bookedItems,
  extraNights,
}: {
  code: string;
  nights: number;
  items: ApiAddOnItem[];
  inCart: Map<string, number | null>;
  booked: Set<string>;
  bookedItems: ApiInvoiceItem[];
  extraNights: number;
}) {
  const daily = items.find(isNightlyPetFee);
  if (!daily) return <ItemList code={code} items={items} inCart={inCart} booked={booked} />;

  const quantity = inCart.get(daily.id) ?? 0;
  const stayNights = Math.max(1, nights + extraNights);
  const petsInCart = quantity > 0 ? Math.max(1, Math.round(quantity / stayNights)) : 0;
  const petsBooked = petsOnBooking(bookedItems, daily, nights);
  const room = MAX_PETS - petsBooked;

  if (room <= 0 && petsInCart === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <OnBooking />
        <p className="text-[14.5px] text-console-label">Your booking already has {MAX_PETS} pets, the most a stay can have.</p>
      </div>
    );
  }

  return (
    <>
      <PetsPicker
        code={code}
        nights={stayNights}
        maxPets={Math.max(1, room)}
        petsBooked={petsBooked}
        dailyFee={{ id: daily.id, name: daily.name, price: unitPrice(daily) }}
        onceFees={items
          .filter((item) => item !== daily && (isPerPet(item) || !isOnBooking(item, booked)))
          .map((item) => ({ id: item.id, name: item.name, price: unitPrice(item), perPet: isPerPet(item) }))}
        petsInCart={petsInCart}
      />
      {petsInCart > 0 ? <ReviewOrder /> : null}
    </>
  );
}

export function AddOnDetails({ addOn, code, nights, inCart, booked, bookedItems, extraNights }: AddOnDetailsProps) {
  const items = sellableItems(addOn);
  const single = items.length === 1 ? items[0] : null;

  return (
    <section
      aria-labelledby="addon-details-title"
      className="grid w-full animate-rise gap-y-5 rounded-[24px] bg-console p-4 shadow-key sm:p-7 lg:w-1/2"
    >
      <div className="flex items-center gap-2">
        <Link
          href={GUEST_HOME_PATH}
          scroll={false}
          aria-label="Close"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-console text-ink shadow-key-sm transition-[box-shadow,color] duration-200 hover:text-brand active:shadow-well"
        >
          <ArrowLeft className="size-[18px]" aria-hidden />
        </Link>
        <h2 id="addon-details-title" className="font-display text-xl font-bold tracking-[-0.01em] text-ink md:text-2xl">
          {addOn.name}
        </h2>
      </div>

      <Description text={addOn.description ?? single?.description ?? null} />

      {addOn.slug === PETS_SLUG ? (
        <Pets code={code} nights={nights} items={items} inCart={inCart} booked={booked} bookedItems={bookedItems} extraNights={extraNights} />
      ) : single ? (
        <SingleItem code={code} item={single} inCart={inCart.has(single.id)} onBooking={isOnBooking(single, booked)} />
      ) : (
        <ItemList code={code} items={items} inCart={inCart} booked={booked} />
      )}
    </section>
  );
}
