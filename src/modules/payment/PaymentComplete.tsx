import Link from "next/link";
import { CheckCircle2, CircleAlert, Clock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { cn, formatMoney } from "@/lib/utils";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";
import { getPaymentOutcome, type OutcomeQuery, type PaymentOutcome } from "./services/outcome.service";

type Copy = { title: string; body: string; icon: typeof Clock; tone: string };

function copyOf({ state, balance, code, amount }: PaymentOutcome): Copy {
  if (state === "failed") {
    return {
      title: "Payment didn’t go through",
      body: "Nothing was added to your booking. Try again, or use another card.",
      icon: CircleAlert,
      tone: "text-brand",
    };
  }

  if (state === "refunded") {
    return {
      title: "We refunded your payment",
      body: "Your items could not be added, because the booking or the price changed while you were paying. The full amount goes back to your card, usually within 5 to 10 days.",
      icon: CircleAlert,
      tone: "text-warn",
    };
  }

  if (state === "waiting" && amount === null) {
    return {
      title: "We’re checking your payment",
      body: "We can’t see a finished payment yet. If you just paid, wait a minute and reload this page. If it still doesn’t show, call the front desk before you pay again.",
      icon: Clock,
      tone: "text-warn",
    };
  }

  if (state === "waiting") {
    const subject = balance ? "your extra night doesn’t show as paid yet" : "your items aren’t on your booking yet";
    const reference = code ? ` and give them your confirmation code, ${code}` : "";
    return {
      title: "Payment received",
      body: `Your card payment went through, but ${subject}. This usually takes a minute. If nothing changes, call the front desk${reference}. Please don’t pay again.`,
      icon: Clock,
      tone: "text-warn",
    };
  }

  return {
    title: balance ? "Your extra night is paid" : "You’re all set",
    body: balance ? "Thank you. There is nothing left to pay for it." : "Thank you. Your items are now on your booking.",
    icon: CheckCircle2,
    tone: "text-done",
  };
}

function Receipt({ items, amount, currency, receipt }: PaymentOutcome) {
  if (items.length === 0 && amount === null && !receipt) return null;

  return (
    <dl className="mt-2 flex w-full max-w-[420px] flex-col gap-3 rounded-[24px] neu-well p-5 text-left text-[14.5px]">
      {items.length > 0 ? (
        <div className="flex justify-between gap-6">
          <dt className="shrink-0 text-console-label">Items</dt>
          <dd className="text-right font-semibold text-ink">{items.join(", ")}</dd>
        </div>
      ) : null}
      {amount !== null ? (
        <div className="flex justify-between gap-6">
          <dt className="text-console-label">Amount</dt>
          <dd className="font-semibold text-ink tabular-nums">{formatMoney(amount, currency)}</dd>
        </div>
      ) : null}
      {receipt ? (
        <div className="flex justify-between gap-6">
          <dt className="text-console-label">Receipt number</dt>
          <dd className="font-semibold text-ink tabular-nums">{receipt}</dd>
        </div>
      ) : null}
    </dl>
  );
}

export async function PaymentComplete({ query }: { query: OutcomeQuery }) {
  const outcome = await getPaymentOutcome(query);
  const { title, body, icon: Icon, tone } = copyOf(outcome);

  return (
    <Panel>
      <div className="flex flex-col items-center gap-4 rounded-[28px] neu-card px-5 py-10 text-center sm:px-8">
        <Icon className={cn("size-12", tone)} aria-hidden />
        <h1 className="font-display text-[26px] leading-[1.1] font-bold tracking-[-0.02em] text-ink sm:text-[36px]">{title}</h1>
        <p className="max-w-[440px] text-[15px] leading-relaxed text-console-label">{body}</p>
        {outcome.state === "failed" ? null : <Receipt {...outcome} />}
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {outcome.state === "failed" ? (
            <Button asChild size="lg">
              <Link href={PAYMENT_PATH}>Try again</Link>
            </Button>
          ) : null}
          {outcome.state === "waiting" ? (
            <Button asChild size="lg">
              <a href={`tel:${SUPPORT_PHONE}`}>Call the front desk</a>
            </Button>
          ) : null}
          <Button asChild size="lg" variant={outcome.state === "added" ? "primary" : "secondary"}>
            <Link href={GUEST_HOME_PATH}>Back to front desk</Link>
          </Button>
        </div>
      </div>
    </Panel>
  );
}

export function PaymentCompleteSkeleton() {
  return (
    <Panel>
      <div className="h-[320px] animate-pulse rounded-[28px] neu-well" aria-hidden />
    </Panel>
  );
}
