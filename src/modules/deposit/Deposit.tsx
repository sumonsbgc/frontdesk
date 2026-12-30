import type { ReactNode } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import { BackLink } from "@/modules/cart/components/BackLink";
import { getCart } from "@/modules/cart/services/cart.service";
import { PayWaiverInstead } from "@/modules/check-in/components/PayWaiverInstead";
import { waiverInstead } from "@/modules/check-in/extras";
import { getCheckIn } from "@/modules/check-in/services/check-in.service";
import { CardPayment } from "@/modules/payment/components/CardPayment";
import { payHref } from "@/modules/payment/utils/payHref";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import { DepositTracker } from "./components/DepositTracker";
import { getSecurityDeposit } from "./services/deposit.service";
import type { SecurityDeposit } from "./types/deposit.types";

const DEPOSIT_TIME_ZONE = "America/Phoenix";

function longDay(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "long", day: "numeric", timeZone: DEPOSIT_TIME_ZONE }).format(new Date(iso));
}

export async function Deposit({ code }: { code: string }) {
  const [deposit, reservation, cart, checkIn] = await Promise.all([getSecurityDeposit(code), getReservation(code), getCart(code), getCheckIn(code)]);
  const waiver = checkIn.open && checkIn.status === "submitted" ? waiverInstead(checkIn) : null;

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <header>
        <BackLink href={`${GUEST_HOME_PATH}/${encodeURIComponent(code)}`} label="Back to reservation" />
        <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Security deposit</h1>
        <p className="mt-1 text-[14px] text-console-label">
          {reservation.listing?.name ?? "Your stay"} · {code}
        </p>
      </header>
      <DepositState code={code} deposit={deposit} hasOrder={cart !== null} waiverPrice={waiver?.amount ?? null} />
    </Panel>
  );
}

type DepositStateProps = { code: string; deposit: SecurityDeposit; hasOrder: boolean; waiverPrice: number | null };

function DepositState({ code, deposit, hasOrder, waiverPrice }: DepositStateProps) {
  const amount = formatMoney(deposit.amount ?? 0, deposit.currency);
  const releaseDay = longDay(deposit.releases_at);

  switch (deposit.state) {
    case "preparing":
    case "processing":
    case "action_required":
      return deposit.payment_id ? <DepositTracker key={deposit.payment_id} code={code} paymentId={deposit.payment_id} /> : null;
    case "scheduled":
      return (
        <Done code={code} title="Your card is saved" hasOrder={hasOrder}>
          We will hold {amount} on {longDay(deposit.holds_at)} and release it on {releaseDay}. No money is taken.
        </Done>
      );
    case "held":
      return (
        <Done code={code} title="Your deposit is held" hasOrder={hasOrder}>
          {amount} is held on your card and will be released on {releaseDay}. No money was taken.
        </Done>
      );
    case "on_booking":
      return (
        <Done code={code} title="Your deposit is on your booking" hasOrder={hasOrder}>
          There is nothing more to do.
        </Done>
      );
    case "released":
      return (
        <Done code={code} title="Your deposit was released" hasOrder={hasOrder}>
          Your bank may take a few days to show it.
        </Done>
      );
    default:
      return <DepositForm code={code} deposit={deposit} hasOrder={hasOrder} waiverPrice={waiverPrice} />;
  }
}

function DepositForm({ code, deposit, hasOrder, waiverPrice }: DepositStateProps) {
  if (deposit.amount === null) {
    return <FormNotice tone="error">The security deposit can&apos;t be set up here. Please call the front desk.</FormNotice>;
  }

  const amount = formatMoney(deposit.amount, deposit.currency);

  return (
    <section className="flex flex-col gap-5 rounded-[28px] neu-card p-5 sm:p-7">
      {deposit.state === "failed" ? <FormNotice tone="error">{deposit.message ?? "Your card was not accepted."} Please try another card.</FormNotice> : null}
      <div>
        <h2 className="text-[19px] font-bold text-ink">{amount} held on your card</h2>
        <p className="mt-1 text-[14px] text-console-label">
          The hold starts on {longDay(deposit.holds_at)} and is released on {longDay(deposit.releases_at)} if there is no damage. It is not a payment, and no money is taken now.
        </p>
      </div>
      <CardPayment key={deposit.payment_id ?? "first"} code={code} amount={deposit.amount} currency={deposit.currency} mode="deposit" />
      {waiverPrice === null ? null : <PayWaiverInstead code={code} price={waiverPrice} />}
      {hasOrder ? (
        <Link href={payHref(code, { fromCheckIn: true })} className="w-fit text-[14px] font-semibold text-brand hover:underline">
          Pay for my other items first
        </Link>
      ) : null}
    </section>
  );
}

function Done({ code, title, hasOrder, children }: { code: string; title: string; hasOrder: boolean; children: ReactNode }) {
  return (
    <section className="flex flex-col items-start gap-4 rounded-[28px] neu-card p-5 sm:p-7">
      <CircleCheck className="size-7 text-done" aria-hidden />
      <div>
        <h2 className="text-[19px] font-bold text-ink">{title}</h2>
        <p className="mt-1 text-[14px] text-console-label">{children}</p>
      </div>
      <Button asChild size="lg">
        <Link href={hasOrder ? payHref(code, { fromCheckIn: true }) : GUEST_HOME_PATH}>{hasOrder ? "Continue to payment" : "Back to front desk"}</Link>
      </Button>
    </section>
  );
}

export function DepositSkeleton() {
  return (
    <Panel className="flex flex-col gap-5">
      <div className="h-16 w-64 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="h-[360px] animate-pulse rounded-3xl neu-well" aria-hidden />
    </Panel>
  );
}
