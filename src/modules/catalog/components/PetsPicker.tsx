"use client";

import { useState, useTransition } from "react";
import { Loader2, Minus, PawPrint, Plus, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { formatMoney } from "@/lib/utils";
import { addToCart, removeFromCart } from "@/modules/cart/actions/cart.actions";
import { useCartActivityWhile } from "@/modules/cart/cartActivity";
import type { CartLine } from "@/modules/cart/types";

type PricedItem = { id: string; name: string; price: number };

type OnceFee = PricedItem & { perPet: boolean };

type PetsPickerProps = {
  code: string;
  nights: number;
  maxPets: number;
  dailyFee: PricedItem;
  onceFees: OnceFee[];
  petsInCart: number;
  petsBooked: number;
};

export function PetsPicker({ code, nights, maxPets, dailyFee, onceFees, petsInCart, petsBooked }: PetsPickerProps) {
  const [pets, setPets] = useState(Math.max(1, petsInCart));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useCartActivityWhile(pending);

  const dailyTotal = pets * dailyFee.price * nights;
  const onceTotal = (fee: OnceFee) => fee.price * (fee.perPet ? pets : 1);
  const total = dailyTotal + onceFees.reduce((sum, fee) => sum + onceTotal(fee), 0);
  const allIds = [dailyFee.id, ...onceFees.map((fee) => fee.id)];
  const unchanged = petsInCart === pets;

  const save = () =>
    startTransition(async () => {
      const lines: CartLine[] = [
        { itemId: dailyFee.id, quantity: pets * nights },
        ...onceFees.map((fee) => ({ itemId: fee.id, quantity: fee.perPet ? pets : null })),
      ];
      const result = await runAction(() => addToCart(code, lines));
      setError(result.ok ? null : result.message);
    });

  const remove = () =>
    startTransition(async () => {
      const result = await runAction(() => removeFromCart(code, allIds));
      setError(result.ok ? null : result.message);
      if (result.ok) setPets(1);
    });

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[20px] bg-console p-4 shadow-well sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="min-w-0 text-[15px] leading-snug font-semibold text-ink sm:text-base">{petsBooked > 0 ? "How many more pets?" : "How many pets?"}</span>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setPets((count) => Math.max(1, count - 1))}
              disabled={pets <= 1 || pending}
              aria-label="One pet fewer"
              className="flex size-9 items-center justify-center rounded-full bg-console text-ink shadow-key-sm transition-[box-shadow] duration-150 active:shadow-well disabled:opacity-40 disabled:shadow-none"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <span className="w-6 text-center font-display text-xl font-bold tabular-nums" aria-live="polite">
              {pets}
            </span>
            <button
              type="button"
              onClick={() => setPets((count) => Math.min(maxPets, count + 1))}
              disabled={pets >= maxPets || pending}
              aria-label="One more pet"
              className="flex size-9 items-center justify-center rounded-full bg-console text-ink shadow-key-sm transition-[box-shadow] duration-150 active:shadow-well disabled:opacity-40 disabled:shadow-none"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <dl className="flex flex-col gap-2 text-[15px] tabular-nums">
          {onceFees.map((fee) => (
            <div key={fee.id} className="flex justify-between gap-4">
              <dt className="text-console-label">{fee.name}</dt>
              <dd className="font-semibold text-ink">{formatMoney(onceTotal(fee))}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <dt className="text-console-label">{dailyFee.name}</dt>
            <dd className="font-semibold text-ink">{formatMoney(dailyTotal)}</dd>
          </div>
          <p className="text-[13px] text-console-label">
            {pets} {pets === 1 ? "pet" : "pets"} × {formatMoney(dailyFee.price)} × {nights} {nights === 1 ? "night" : "nights"}
          </p>
          <div className="mt-2 flex justify-between gap-4 border-t border-white/80 pt-3">
            <dt className="font-bold text-ink">Total</dt>
            <dd className="font-bold text-ink">{formatMoney(total)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[12.5px] text-console-label">Tax is added in your order overview.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {petsInCart === 0 || !unchanged ? (
          <Button type="button" size="lg" onClick={save} disabled={pending} className="w-full sm:w-auto">
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <PawPrint aria-hidden />}
            {petsInCart === 0 ? "Add pets" : "Update pets"}
          </Button>
        ) : null}
        {petsInCart > 0 ? (
          <Button type="button" size="lg" variant="secondary" onClick={remove} disabled={pending} className="w-full sm:w-auto">
            <X aria-hidden />
            Remove pets
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-[13px] text-brand-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
