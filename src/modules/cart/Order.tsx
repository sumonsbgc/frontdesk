import Link from "next/link";
import { ArrowRight, CalendarClock, ChevronLeft, CreditCard, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH, OVERVIEW_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { formatMoney } from "@/lib/utils";
import type { ApiPayLaterPlan } from "@/modules/reservations/types";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { NoBookings } from "@/modules/reservations/Reservations";
import { getReservation, getSelectedBooking } from "@/modules/reservations/services/reservations.service";
import { CardPayment } from "./components/CardPayment";
import { OrderSummary } from "./components/OrderSummary";
import { payLaterDue } from "./payLater";
import { getCart } from "./services/cart.service";

type Step = "overview" | "payment";

const HEADINGS: Record<Step, string> = { overview: "Order overview", payment: "Payment" };

function BackLink({ step }: { step: Step }) {
  const href = step === "payment" ? OVERVIEW_PATH : GUEST_HOME_PATH;
  return (
    <Link href={href} className="mb-1 inline-flex items-center gap-1 text-[13px] font-semibold text-stone hover:text-brand">
      <ChevronLeft className="size-4" aria-hidden />
      {step === "payment" ? "Back to overview" : "Back to front desk"}
    </Link>
  );
}

function EmptyOrder() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
      <ShoppingBag className="size-8 text-mist" aria-hidden />
      <p className="font-semibold text-ink">Your cart is empty</p>
      <p className="max-w-[320px] text-[14px] text-stone">Pick an add-on on the front desk, like early check-in or a pet.</p>
      <Button asChild variant="secondary" className="mt-2">
        <Link href={GUEST_HOME_PATH}>Browse add-ons</Link>
      </Button>
    </div>
  );
}

function dueLabel(plan: ApiPayLaterPlan, timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: timeZone ?? "America/Phoenix" }).format(new Date(plan.due_at));
}

function BalanceDue({ code, step, amount, currency, plan, timeZone }: { code: string; step: Step; amount: number; currency: string; plan: ApiPayLaterPlan; timeZone: string | null }) {
  return (
    <section aria-labelledby="balance-due" className="flex max-w-[560px] flex-col gap-5 rounded-3xl border border-line p-5 sm:p-7">
      <h2 id="balance-due" className="flex items-center gap-2 text-lg font-bold text-ink">
        <CalendarClock className="size-5 text-brand" aria-hidden />
        Your extra night
      </h2>
      <p className="text-[14.5px] text-stone">
        {plan.overdue ? "It was due " : "It is due "}
        <strong className="text-ink">{dueLabel(plan, timeZone)}</strong>. {formatMoney(amount, currency)} is left to pay.
      </p>
      {step === "payment" ? (
        <CardPayment key={`balance-${plan.id}`} code={code} amount={amount} currency={currency} mode="balance" />
      ) : (
        <Button asChild size="lg">
          <Link href={PAYMENT_PATH}>
            Pay {formatMoney(amount, currency)}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      )}
    </section>
  );
}

function heldUntil(iso: string, timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: timeZone ?? "America/Phoenix" }).format(new Date(iso));
}

export async function Order({ step }: { step: Step }) {
  const { selected } = await getSelectedBooking();

  if (!selected) {
    return (
      <Panel className="flex flex-col gap-6">
        <BackLink step={step} />
        <NoBookings />
      </Panel>
    );
  }

  const code = selected.confirmation_code;
  const [reservation, cart, addOns] = await Promise.all([getReservation(code), getCart(code), getAddOns()]);
  const timeZone = reservation.listing?.timezone ?? null;
  const owed = payLaterDue(reservation);
  const plan = reservation.pay_later?.plan ?? null;

  return (
    <Panel className="flex flex-col gap-6 sm:gap-8">
      <header>
        <BackLink step={step} />
        <h1 className="text-[22px] font-bold tracking-[-0.01em] text-ink sm:text-[30px]">{HEADINGS[step]}</h1>
        <p className="mt-1 text-[14px] text-stone">
          {selected.listing?.name ?? "Your stay"} · {code}
        </p>
      </header>

      {!cart && owed > 0 && plan ? (
        <BalanceDue code={code} step={step} amount={owed} currency={reservation.currency.toUpperCase()} plan={plan} timeZone={timeZone} />
      ) : !cart ? (
        <EmptyOrder />
      ) : step === "payment" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <section aria-labelledby="pay-by-card" className="flex flex-col gap-5 rounded-3xl border border-line p-5 sm:p-7">
            <h2 id="pay-by-card" className="flex items-center gap-2 text-lg font-bold text-ink">
              <CreditCard className="size-5 text-brand" aria-hidden />
              Pay by card
            </h2>
            <CardPayment key={cart.id} code={code} amount={cart.totals.due_now} currency={cart.currency.toUpperCase()} />
            <p className="text-[12.5px] text-stone">
              Prices are held until {heldUntil(cart.expires_at, timeZone)}. Nothing is added to your stay until you pay.
            </p>
          </section>

          <aside aria-label="Order summary" className="order-first flex flex-col gap-4 lg:sticky lg:top-6 lg:order-none">
            <OrderSummary code={code} cart={cart} addOns={addOns} nights={reservation.nights} />
            <Link href={GUEST_HOME_PATH} className="text-center text-[14px] font-semibold text-brand hover:text-brand-deep">
              Add more items
            </Link>
          </aside>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <OrderSummary code={code} cart={cart} addOns={addOns} nights={reservation.nights} />

          <aside className="flex flex-col gap-4 rounded-3xl border border-line p-5">
            <Button asChild size="lg">
              <Link href={PAYMENT_PATH}>
                Continue to payment
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href={GUEST_HOME_PATH}>
                <Plus aria-hidden />
                Add more
              </Link>
            </Button>
            <p className="text-[12.5px] text-stone">
              Prices are held until {heldUntil(cart.expires_at, timeZone)}. Nothing is added to your stay until you pay.
            </p>
          </aside>
        </div>
      )}
    </Panel>
  );
}

export function OrderSkeleton() {
  return (
    <Panel className="flex flex-col gap-6">
      <div className="h-16 w-48 animate-pulse rounded-xl bg-paper" aria-hidden />
      <div className="h-[260px] animate-pulse rounded-3xl bg-paper" aria-hidden />
    </Panel>
  );
}
