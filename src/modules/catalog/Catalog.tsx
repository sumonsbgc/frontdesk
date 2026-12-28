import { getCart } from "@/modules/cart/services/cart.service";
import { getReservationAfterCheckIn } from "@/modules/reservations/services/reservations.service";
import { getExtensionWindow } from "@/modules/stay/services/extension.service";
import { extensionInCart } from "@/modules/stay/extensionInCart";
import { bookedAddOnKeys, EXTEND_STAY_SLUG, isAddOnOnBooking, isPast, isPayLater, opensDetails, pastFeeTypes, petsAllowed, PETS_SLUG, SUPPORT_PHONE, takenFeeTypes, targetFor, type TileTarget } from "./addons";
import { mainFlowAddOns } from "./flows";
import { AddOnDetails } from "./components/AddOnDetails";
import { CatalogTile } from "./components/CatalogTile";
import { getAddOns } from "./services/catalog.service";
import type { ApiAddOn } from "./types";

const CONSOLE = "flex flex-col gap-6 sm:gap-8";

const KEY_GRID = "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-7";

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
    return <p className="rounded-[28px] bg-console p-6 text-[14.5px] text-console-label shadow-console">Nothing to show for this booking yet.</p>;
  }

  const inCart = new Map((cart?.items ?? []).flatMap((item) => (item.add_on_item_id ? [[item.add_on_item_id, item.quantity] as const] : [])));
  const extension = extensionInCart(cart);
  const booked = bookedAddOnKeys(reservation.invoice_items);
  const past = pastFeeTypes(reservation);
  const holdsAny = (addOn: ApiAddOn) => addOn.items.some((item) => inCart.has(item.id));
  const taken = takenFeeTypes(reservation);
  const offered = (addOn: ApiAddOn) => !isPast(addOn, past) && (addOn.slug !== PETS_SLUG || petsAllowed(reservation));
  const available = addOns.filter((addOn) => offered(addOn) || holdsAny(addOn) || isAddOnOnBooking(addOn, booked));
  const isTaken = (addOn: ApiAddOn) => isPast(addOn, taken) && !holdsAny(addOn) && !isAddOnOnBooking(addOn, booked);
  const callUs: TileTarget = { kind: "support", channel: "call", phone: contactPhone?.replace(/[^\d+]/g, "") || SUPPORT_PHONE, code };
  const selected = available.find((addOn) => addOn.slug === selectedSlug && opensDetails(addOn) && !isTaken(addOn)) ?? null;

  return (
    <div className={CONSOLE}>
      {selected ? (
        <AddOnDetails
          key={selected.id}
          addOn={selected}
          code={code}
          nights={nights}
          inCart={inCart}
          booked={booked}
          bookedItems={reservation.invoice_items}
          extraNights={cart?.accommodation?.nights_added ?? 0}
        />
      ) : null}
      <ul className={KEY_GRID}>
        {mainFlowAddOns(available, reservation.door_access ?? null)
          .filter((addOn) => addOn !== selected)
          .map((addOn, order) => (
            <CatalogTile
              key={addOn.id}
              addOn={addOn}
              order={order}
              inCart={isPayLater(addOn) ? payLaterInCart : addOn.slug === EXTEND_STAY_SLUG ? extension !== null : holdsAny(addOn)}
              onBooking={isAddOnOnBooking(addOn, booked)}
              target={isTaken(addOn) ? callUs : targetFor(addOn, code, contactPhone, reservation.door_access ?? null)}
              note={isTaken(addOn) ? "Not free that day · call us" : null}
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
    <div className={CONSOLE} aria-hidden>
      <div className={KEY_GRID}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex h-[176px] flex-col items-center justify-center gap-3 rounded-[28px] key-surface shadow-key sm:h-[226px]">
            <span className="size-[68px] animate-pulse rounded-full shadow-well sm:size-[84px]" />
            <span className="h-3 w-20 animate-pulse rounded-full shadow-well" />
          </div>
        ))}
      </div>
    </div>
  );
}
