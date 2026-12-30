"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { PayBar } from "@/components/frontdesk/PayBar";
import { runAction } from "@/lib/api/errors/runAction";
import { formatClock, formatMoney } from "@/lib/utils";
import { useCartActivityWhile } from "@/modules/cart/cartActivity";
import { saveCheckInItemsAction } from "../actions/check-in.actions";
import { extrasOffer, itemsTotal, selectedItems } from "../extras";
import { useExtrasPreview } from "../hooks/useExtrasPreview";
import type { ApiCheckIn, CheckInExtras, ExtrasSelection, ItemImages } from "../types";
import { ItemTile } from "./ItemTile";
import { OrderFolio } from "./OrderFolio";
import { NEW_PET, PetsChooser } from "./PetsChooser";
import { ProtectionOptions } from "./ProtectionOptions";

type ExtrasChooserProps = {
  code: string;
  checkIn: ApiCheckIn;
  extras: CheckInExtras;
  images: ItemImages;
  initial: ExtrasSelection;
  hasOrder: boolean;
};

export function ExtrasChooser({ code, checkIn, extras, images, initial, hasOrder }: ExtrasChooserProps) {
  const router = useRouter();
  const [selection, setSelection] = useState(initial);
  const [failure, setFailure] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const petsRef = useRef<HTMLLIElement>(null);
  const [pending, startTransition] = useTransition();
  useCartActivityWhile(pending);

  const pets = selection.pets;
  const offer = extrasOffer(extras, checkIn);
  const deposit = offer.protection.find((option) => option.value === "deposit" && option.value === selection.protection) ?? null;
  const needsProtection = offer.protection.length > 0;
  const items = selectedItems(selection, extras, checkIn);
  const preview = useExtrasPreview(code, items);
  const pricing = preview.status === "loading";
  const nothingChosen = items.length === 0 && !deposit;
  const total = preview.status === "ready" ? preview.quote.dueNow : itemsTotal(items);
  const actionLabel = nothingChosen ? (hasOrder ? "Remove from my order" : "Save changes") : deposit ? "Add card for deposit" : "Pay now";
  const changed = JSON.stringify(selection) !== JSON.stringify(initial);
  const blocked = pending || pricing || (nothingChosen && !hasOrder && !changed);
  const change = (changes: Partial<ExtrasSelection>) => setSelection((current) => ({ ...current, ...changes }));

  const hasExtras = Boolean(offer.pets || offer.early_check_in || offer.late_check_out);

  if (!needsProtection && !hasExtras) return null;

  const save = () => {
    if (pets.some((pet) => !pet.type)) {
      setShowMissing(true);
      window.requestAnimationFrame(() => petsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    startTransition(async () => {
      const result = await runAction(() => saveCheckInItemsAction(code, selection));
      setFailure(result.ok ? null : result.message);
      if (result.ok) router.push(result.data.next);
    });
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
      <section className="min-w-0 rounded-[24px] neu-card p-4 sm:p-7">
        <h2 className="text-[19px] font-bold text-ink">Finish your order</h2>
        <p className="mt-1 text-[14px] text-console-label">Not on your booking yet. Change anything you like, then continue.</p>

        {needsProtection ? (
          <div className="mt-6">
            <h3 className="mb-3 text-[15px] font-semibold text-ink">Damage protection</h3>
            <ProtectionOptions options={offer.protection} images={images} chosen={selection.protection} onChoose={(protection) => change({ protection })} disabled={pending} />
          </div>
        ) : null}

        {hasExtras ? <h3 className="mt-6 mb-3 text-[15px] font-semibold text-ink">Extras</h3> : null}
        <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5">
          {offer.pets && extras.pets ? (
            <>
              <ItemTile
                name="Pets"
                image={images.pets}
                text={`${formatMoney(extras.pets.daily.price)} per pet, per night`}
                selected={pets.length > 0}
                disabled={pending || offer.pets.min > 0}
                onToggle={() => change({ pets: pets.length > 0 ? [] : [NEW_PET] })}
                className="col-span-2 sm:col-span-1"
              />
              {pets.length > 0 ? (
                <li ref={petsRef} className="col-span-full min-w-0 animate-rise sm:order-last">
                  <PetsChooser pets={pets} min={offer.pets.min} max={offer.pets.max} types={checkIn.pet_types} showMissing={showMissing} disabled={pending} onChange={(next) => change({ pets: next })} />
                </li>
              ) : null}
            </>
          ) : null}
          {offer.early_check_in && extras.earlyCheckIn ? (
            <ItemTile
              name="Early check-in"
              image={images.early_check_in}
              text={priceAndTime(extras.earlyCheckIn.price, "from", extras.times.early_check_in)}
              selected={selection.early_check_in}
              disabled={pending}
              onToggle={() => change({ early_check_in: !selection.early_check_in })}
            />
          ) : null}
          {offer.late_check_out && extras.lateCheckOut ? (
            <ItemTile
              name="Late check-out"
              image={images.late_check_out}
              text={priceAndTime(extras.lateCheckOut.price, "until", extras.times.late_check_out)}
              selected={selection.late_check_out}
              disabled={pending}
              onToggle={() => change({ late_check_out: !selection.late_check_out })}
            />
          ) : null}
        </ul>

      </section>

      <aside aria-label="Price breakdown" className="min-w-0 rounded-[24px] neu-card p-4 sm:p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 text-[17px] font-bold text-ink">Price breakdown</h2>
        <OrderFolio items={items} deposit={deposit} preview={preview} />

        {deposit && items.length ? <p className="mt-3 text-[13px] text-console-label">You pay for the other items after you add your card.</p> : null}
        <div className="mt-4 hidden flex-col gap-3 lg:flex">
          <Button size="lg" className="h-14 w-full text-[16px]" onClick={save} disabled={blocked}>
            {pending || pricing ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {actionLabel}
          </Button>
          {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
        </div>
      </aside>

      <PayBar
        label={preview.status === "failed" ? "Before taxes" : "Total"}
        amount={items.length ? formatMoney(total) : null}
        loading={pricing}
        notice={failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
      >
        <Button size="lg" className="w-full px-4" onClick={save} disabled={blocked}>
          {pending || pricing ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {actionLabel}
        </Button>
      </PayBar>
    </div>
  );
}

function priceAndTime(price: number, word: string, time: string | null): string {
  return time ? `${formatMoney(price)} · ${word} ${formatClock(time)}` : formatMoney(price);
}
