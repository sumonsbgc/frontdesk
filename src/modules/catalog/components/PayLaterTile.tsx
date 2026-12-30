"use client";

import { useState, useTransition, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { CalendarClock, Loader2, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { OVERVIEW_PATH } from "@/lib/auth/constants";
import { payHref } from "@/modules/payment/utils/payHref";
import { formatMoney } from "@/lib/utils";
import { choosePayLater } from "@/modules/cart/actions/cart.actions";
import { useCartActivityWhile } from "@/modules/cart/cartActivity";
import type { ApiPayLaterOffer, ApiPayLaterPlan } from "@/modules/reservations/types";

type PayLaterTileProps = {
  code: string;
  imageUrl: string | null;
  offer: ApiPayLaterOffer;
  plan: ApiPayLaterPlan | null;
  inCart: boolean;
  cartHasOtherItems: boolean;
  className: string;
  children: ReactNode;
};

function longDay(day: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

function dueTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix" }).format(new Date(iso));
}

function PlanState({ code, plan }: { code: string; plan: ApiPayLaterPlan }) {
  const currency = plan.currency.toUpperCase();

  if (plan.status !== "active" || plan.remaining <= 0) {
    return <p className="text-[14.5px] text-console-label">Your extra night is paid. Thank you.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[14.5px] text-console-label">
        {plan.overdue ? "Your extra night was due " : "Your extra night is due "}
        <strong className="text-ink">{dueTime(plan.due_at)}</strong>.
      </p>
      <dl className="flex flex-col gap-2 rounded-2xl neu-well p-4 text-[14.5px] tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-console-label">Night</dt>
          <dd className="text-ink">{formatMoney(plan.deferred, currency)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-console-label">Paid so far</dt>
          <dd className="text-ink">{formatMoney(plan.paid, currency)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line pt-2">
          <dt className="font-bold text-ink">Left to pay</dt>
          <dd className="font-bold text-brand">{formatMoney(plan.remaining, currency)}</dd>
        </div>
      </dl>
      <Button asChild size="lg">
        <a href={payHref(code)}>Pay {formatMoney(plan.remaining, currency)} now</a>
      </Button>
    </div>
  );
}

export function PayLaterTile({ code, imageUrl, offer, plan, inCart, cartHasOtherItems, className, children }: PayLaterTileProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useCartActivityWhile(pending);
  const available = offer.state === "available";

  function choose() {
    startTransition(async () => {
      const result = await runAction(() => choosePayLater(code));
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.push(OVERVIEW_PATH);
    });
  }

  return (
    <Dialog.Root onOpenChange={() => setError(null)}>
      <Dialog.Trigger className={className}>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 animate-rise overflow-y-auto rounded-[28px] key-surface p-5 shadow-2xl focus-visible:outline-none sm:p-7">
          <Dialog.Close
            aria-label="Close"
            className="absolute top-4 right-4 z-10 flex size-9 items-center justify-center rounded-full text-console-label transition-colors hover:bg-white/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X className="size-[18px]" aria-hidden />
          </Dialog.Close>

          <div className="flex flex-col gap-5">
            {imageUrl ? (
              <span className="relative block size-16 rounded-2xl neu-card">
                <Image src={imageUrl} alt="" fill sizes="64px" className="object-contain p-2" />
              </span>
            ) : (
              <span className="flex size-14 items-center justify-center rounded-full neu-well text-brand">
                <CalendarClock className="size-6" aria-hidden />
              </span>
            )}
            <div className="flex flex-col gap-1.5 pr-8">
              <Dialog.Title className="text-2xl font-bold text-ink">Stay one more night, pay later</Dialog.Title>
              <Dialog.Description className="text-[14.5px] text-console-label">
                Keep your room an extra night now and pay for the night by your new check-out time.
              </Dialog.Description>
            </div>

            {plan ? (
              <PlanState code={code} plan={plan} />
            ) : available ? (
              <div className="flex flex-col gap-4">
                <dl className="flex flex-col gap-2 rounded-2xl neu-well p-4 text-[14.5px]">
                  {offer.new_check_out ? (
                    <div className="flex justify-between gap-4">
                      <dt className="text-console-label">New check-out</dt>
                      <dd className="text-right font-semibold text-ink">{longDay(offer.new_check_out)}</dd>
                    </div>
                  ) : null}
                  {offer.fee !== null ? (
                    <div className="flex justify-between gap-4 tabular-nums">
                      <dt className="text-console-label">Pay later fee, due now</dt>
                      <dd className="font-semibold text-ink">{formatMoney(offer.fee)}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-4">
                    <dt className="text-console-label">The night</dt>
                    <dd className="text-right text-ink">Due by check-out</dd>
                  </div>
                </dl>
                <p className="text-[13px] text-console-label">
                  You see the night&apos;s price on the next screen before you pay.
                  {offer.auto_charge ? " The card you pay the fee with is saved and charged for the night at check-out if it is still unpaid." : " We email you a reminder on check-out day."}
                </p>
                {cartHasOtherItems && !inCart ? (
                  <p className="rounded-2xl neu-well p-3 text-[13px] text-console-label">Pay later goes in a cart on its own. The items in your cart now are taken out.</p>
                ) : null}
                {error ? (
                  <p role="alert" className="text-[13px] font-semibold text-brand-deep">
                    {error}
                  </p>
                ) : null}
                {inCart ? (
                  <Button asChild size="lg">
                    <a href={OVERVIEW_PATH}>Review your order</a>
                  </Button>
                ) : (
                  <Button size="lg" onClick={choose} disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
                    Choose pay later
                  </Button>
                )}
              </div>
            ) : (
              <p className="rounded-2xl neu-well p-4 text-[14.5px] text-console-label">{offer.message ?? "Pay later is not available for this booking."}</p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
