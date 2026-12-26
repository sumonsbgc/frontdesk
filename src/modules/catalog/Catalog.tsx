import { getCart } from "@/modules/cart/services/cart.service";
import { getReservationAfterCheckIn } from "@/modules/reservations/services/reservations.service";
import { getExtensionWindow } from "@/modules/stay/services/extension.service";
import { EXTEND_STAY_SLUG, isPayLater, offersTile, opensDetails, targetFor } from "./addons";
import { AddOnDetails } from "./components/AddOnDetails";
import { CatalogTile } from "./components/CatalogTile";
import { getAddOns } from "./services/catalog.service";

type CatalogProps = {
  code: string;
  nights: number;
  contactPhone: string | null;
  selectedSlug: string | null;
};

export async function Catalog({ code, nights, contactPhone, selectedSlug }: CatalogProps) {
  const [addOns, cart, reservation] = await Promise.all([getAddOns(), getCart(code), getReservationAfterCheckIn(code)]);
  const extensionWindow = await getExtensionWindow(reservation);
  const payLaterInCart = Boolean(cart?.pay_later);
  const payLaterAddOn = addOns.find(isPayLater) ?? null;
  const payLater = reservation.pay_later
    ? {
        code,
        imageUrl: payLaterAddOn?.imageUrl ?? null,
        offer: reservation.pay_later.offer,
        plan: reservation.pay_later.plan,
        inCart: payLaterInCart,
        cartHasOtherItems: !payLaterInCart && Boolean(cart && (cart.items.length > 0 || cart.accommodation)),
      }
    : null;

  if (addOns.length === 0) {
    return <p className="text-[14.5px] text-stone">Nothing to show for this booking yet.</p>;
  }

  const inCart = new Map((cart?.items ?? []).flatMap((item) => (item.add_on_item_id ? [[item.add_on_item_id, item.quantity] as const] : [])));
  const extension = cart?.accommodation && !payLaterInCart
    ? { checkOut: cart.accommodation.check_out, nights: cart.accommodation.nights_added, amount: cart.accommodation.amount }
    : null;
  const selected = addOns.find((addOn) => addOn.slug === selectedSlug && opensDetails(addOn)) ?? null;

  return (
    <div className="flex flex-col gap-4">
      {selected ? <AddOnDetails key={selected.id} addOn={selected} code={code} nights={nights} inCart={inCart} /> : null}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {addOns
          .filter((addOn) => addOn !== selected && offersTile(addOn, reservation.door_access ?? null))
          .map((addOn) => (
            <CatalogTile
              key={addOn.id}
              addOn={addOn}
              inCart={isPayLater(addOn) ? payLaterInCart : addOn.slug === EXTEND_STAY_SLUG ? extension !== null : addOn.items.some((item) => inCart.has(item.id))}
              target={targetFor(addOn, code, contactPhone, reservation.door_access ?? null)}
              payLater={isPayLater(addOn) ? payLater : null}
              extend={addOn.slug === EXTEND_STAY_SLUG ? { code, window: extensionWindow, inCart: extension, autoOpen: selectedSlug === EXTEND_STAY_SLUG } : null}
            />
          ))}
      </ul>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="h-[150px] animate-pulse rounded-2xl bg-paper sm:h-[190px]" />
      ))}
    </div>
  );
}
