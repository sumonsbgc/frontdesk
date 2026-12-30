"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { CartPlusIcon } from "@/components/frontdesk/CartPlusIcon";
import { Button } from "@/components/frontdesk/Button";
import { OVERVIEW_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { cn, formatMoney } from "@/lib/utils";
import { useCartActivity } from "../cartActivity";

export type CartMenuLine = {
  key: string;
  title: string;
  detail: string | null;
  amount: number;
};

type CartMenuProps = {
  count: number;
  lines: CartMenuLine[];
  tax: number;
  dueNow: number;
  currency: string;
  expired: boolean;
};

export function CartMenu({ count, lines, tax, dueNow, currency, expired }: CartMenuProps) {
  const busy = useCartActivity();

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={count === 0 ? "Cart, empty" : `Cart, ${count} item${count === 1 ? "" : "s"}`}
        className="relative flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full key-surface shadow-key outline-hidden transition-[box-shadow,transform] duration-200 hover:shadow-key-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.97] active:shadow-key-pressed data-[state=open]:shadow-key-pressed"
      >
        <CartPlusIcon className="size-7 translate-x-px text-[#ee2751]" aria-hidden />
        {busy ? (
          <span aria-hidden className="absolute -top-0.5 -right-0.5 h-[22px] min-w-[22px] animate-pulse rounded-full bg-brand/70 shadow-pilot-red" />
        ) : count > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white tabular-nums shadow-pilot-red">
            {count}
          </span>
        ) : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={12}
          collisionPadding={16}
          className="z-50 w-[min(340px,calc(100vw-2rem))] animate-rise rounded-[28px] key-surface p-5 shadow-key-lift outline-hidden"
        >
          <p className="font-display text-[17px] font-bold tracking-[-0.01em] text-ink">Your cart</p>
          {expired ? (
            <div className="mt-3 flex flex-col gap-4">
              <p className="rounded-2xl neu-well px-4 py-5 text-center text-[14px] text-console-label">
                Your cart expired, so its prices are no longer held.
              </p>
              <Popover.Close asChild>
                <Button asChild variant="secondary" size="md">
                  <Link href={OVERVIEW_PATH}>See what was in it</Link>
                </Button>
              </Popover.Close>
            </div>
          ) : busy ? (
            <div className="mt-3 flex flex-col gap-2" role="status" aria-label="Updating your cart">
              {[0, 1].map((row) => (
                <span key={row} className="h-14 animate-pulse rounded-2xl neu-well" />
              ))}
              <span className="mt-2 h-6 w-32 animate-pulse self-end rounded-full neu-well" />
            </div>
          ) : lines.length === 0 ? (
            <p className="mt-3 rounded-2xl neu-well px-4 py-5 text-center text-[14px] text-console-label">
              Nothing here yet. Pick an add-on to get started.
            </p>
          ) : (
            <>
              <ul className="mt-3 flex max-h-[260px] flex-col gap-2 overflow-y-auto">
                {lines.map((line) => (
                  <li key={line.key} className="flex items-start justify-between gap-3 rounded-2xl neu-well px-4 py-3">
                    <span className="min-w-0">
                      <span className="block text-[14.5px] leading-snug font-semibold text-ink">{line.title}</span>
                      {line.detail ? (
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-console-label">{line.detail}</span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-[14.5px] font-semibold text-ink tabular-nums">
                      {formatMoney(line.amount, currency)}
                    </span>
                  </li>
                ))}
              </ul>
              {tax > 0 ? (
                <div className="mt-4 flex items-baseline justify-between text-[13.5px]">
                  <span className="text-console-label">Tax</span>
                  <span className="font-semibold text-ink tabular-nums">{formatMoney(tax, currency)}</span>
                </div>
              ) : null}
              <div className={cn("flex items-baseline justify-between", tax > 0 ? "mt-1.5" : "mt-4")}>
                <span className="text-[13px] font-semibold text-console-label">Due now</span>
                <span className="text-[20px] font-bold text-brand tabular-nums">{formatMoney(dueNow, currency)}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Popover.Close asChild>
                  <Button asChild variant="secondary" size="md">
                    <Link href={OVERVIEW_PATH}>View order</Link>
                  </Button>
                </Popover.Close>
                <Popover.Close asChild>
                  <Button asChild size="md">
                    <Link href={PAYMENT_PATH}>Pay now</Link>
                  </Button>
                </Popover.Close>
              </div>
            </>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
