import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GUEST_HOME_PATH, OVERVIEW_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import { isPerPet, MAX_PETS, PETS_SLUG, sellableItems, unitPrice } from "../addons";
import type { ApiAddOn, ApiAddOnItem } from "../types";
import { CartToggle } from "./CartToggle";
import { PetsPicker } from "./PetsPicker";

type AddOnDetailsProps = {
  addOn: ApiAddOn;
  code: string;
  nights: number;
  inCart: Map<string, number | null>;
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

function SingleItem({ code, item, inCart }: { code: string; item: ApiAddOnItem; inCart: boolean }) {
  return (
    <>
      <p className="text-[36px] leading-none font-bold text-ink tabular-nums">{formatMoney(unitPrice(item))}</p>
      <div className="flex flex-wrap items-center gap-4">
        <CartToggle code={code} lines={[{ itemId: item.id, quantity: null }]} inCart={inCart} />
        {inCart ? <ReviewOrder /> : null}
      </div>
    </>
  );
}

function ItemList({ code, items, inCart }: { code: string; items: ApiAddOnItem[]; inCart: Map<string, number | null> }) {
  return (
    <>
      <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl bg-white">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{item.name}</p>
              <p className="text-[14px] font-semibold text-brand tabular-nums">{formatMoney(unitPrice(item))}</p>
              {item.description ? <p className="mt-0.5 text-[13px] text-stone">{item.description}</p> : null}
            </div>
            <CartToggle code={code} lines={[{ itemId: item.id, quantity: null }]} inCart={inCart.has(item.id)} addLabel="Add" size="sm" />
          </li>
        ))}
      </ul>
      {items.some((item) => inCart.has(item.id)) ? <ReviewOrder /> : null}
    </>
  );
}

function Pets({ code, nights, items, inCart }: { code: string; nights: number; items: ApiAddOnItem[]; inCart: Map<string, number | null> }) {
  const daily = items.find(isPerPet);
  if (!daily) return <ItemList code={code} items={items} inCart={inCart} />;

  const quantity = inCart.get(daily.id) ?? 0;
  const petsInCart = quantity > 0 ? Math.max(1, Math.round(quantity / Math.max(1, nights))) : 0;

  return (
    <>
      <PetsPicker
        code={code}
        nights={Math.max(1, nights)}
        maxPets={MAX_PETS}
        dailyFee={{ id: daily.id, name: daily.name, price: unitPrice(daily) }}
        onceFees={items.filter((item) => item !== daily).map((item) => ({ id: item.id, name: item.name, price: unitPrice(item) }))}
        petsInCart={petsInCart}
      />
      {petsInCart > 0 ? <ReviewOrder /> : null}
    </>
  );
}

export function AddOnDetails({ addOn, code, nights, inCart }: AddOnDetailsProps) {
  const items = sellableItems(addOn);
  const single = items.length === 1 ? items[0] : null;

  return (
    <section
      aria-labelledby="addon-details-title"
      className="grid w-full animate-rise gap-y-5 rounded-2xl bg-[#f5f5f5] p-5 sm:p-6 lg:w-1/2"
    >
      <div className="flex items-center gap-2">
        <Link
          href={GUEST_HOME_PATH}
          scroll={false}
          aria-label="Close"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeft className="size-[18px]" aria-hidden />
        </Link>
        <h2 id="addon-details-title" className="text-xl font-bold text-ink md:text-2xl">
          {addOn.name}
        </h2>
      </div>

      <Description text={addOn.description ?? single?.description ?? null} />

      {addOn.slug === PETS_SLUG ? (
        <Pets code={code} nights={nights} items={items} inCart={inCart} />
      ) : single ? (
        <SingleItem code={code} item={single} inCart={inCart.has(single.id)} />
      ) : (
        <ItemList code={code} items={items} inCart={inCart} />
      )}
    </section>
  );
}
