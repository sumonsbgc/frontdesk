import Link from "next/link";
import { Check, CircleAlert, Clock, RefreshCw, type LucideIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { cn, formatMoney, formatMonthDay, pluralize } from "@/lib/utils";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";
import { SupportTile } from "@/modules/catalog/components/SupportTile";
import { payHref } from "./utils/payHref";
import { getPaymentOutcome, type OutcomeQuery, type PaymentOutcome } from "./services/outcome.service";

type Tone = "done" | "warn" | "brand";

type Copy = { eyebrow: string; title: string; body: string; icon: LucideIcon; tone: Tone };

const TONE_TEXT: Record<Tone, string> = { done: "text-done", warn: "text-warn", brand: "text-brand" };
const TONE_PILOT: Record<Tone, string> = { done: "bg-done", warn: "bg-warn", brand: "bg-brand" };

function copyOf({ state, balance, code, amount }: PaymentOutcome): Copy {
  if (state === "failed") {
    return {
      eyebrow: "Payment not completed",
      title: "Payment didn’t go through",
      body: "Nothing was added to your booking. Try again, or use another card.",
      icon: CircleAlert,
      tone: "brand",
    };
  }

  if (state === "refunded") {
    return {
      eyebrow: "Payment refunded",
      title: "We refunded your payment",
      body: "Your items could not be added, because the booking or the price changed while you were paying. The full amount goes back the way you paid, usually within 5 to 10 days.",
      icon: RefreshCw,
      tone: "warn",
    };
  }

  if (state === "waiting" && amount === null) {
    return {
      eyebrow: "Checking",
      title: "We’re checking your payment",
      body: "We can’t see a finished payment yet. If you just paid, wait a minute and reload this page. If it still doesn’t show, call the front desk before you pay again.",
      icon: Clock,
      tone: "warn",
    };
  }

  if (state === "waiting") {
    const subject = balance ? "your extra night doesn’t show as paid yet" : "your items aren’t on your booking yet";
    const reference = code ? ` and give them your confirmation code, ${code}` : "";
    return {
      eyebrow: "Almost there",
      title: "Payment received",
      body: `Your payment went through, but ${subject}. This usually takes a minute. If nothing changes, call the front desk${reference}. Please don’t pay again.`,
      icon: Clock,
      tone: "warn",
    };
  }

  return {
    eyebrow: "Payment confirmed",
    title: balance ? "Your extra night is paid" : "You’re all set",
    body: balance ? "Thank you. There is nothing left to pay for it." : "Thank you. Your items are now on your booking.",
    icon: Check,
    tone: "done",
  };
}

function formatPaidAt(iso: string, timezone: string | null): string {
  const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" };
  try {
    return new Intl.DateTimeFormat("en-US", { ...options, timeZone: timezone ?? undefined }).format(new Date(iso));
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(new Date(iso));
  }
}

function methodLabel(method: string): string {
  const spaced = method.replace(/[_-]+/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3 text-[15px]">
      <dt className="shrink-0 text-console-label">{label}</dt>
      <dd className="text-right font-semibold text-ink">{children}</dd>
    </div>
  );
}

function KeyCard({ outcome, tone }: { outcome: PaymentOutcome; tone: Tone }) {
  const { amount, currency, code } = outcome;
  const settled = outcome.state === "added";
  if (amount === null && !code) return null;

  return (
    <div
      className={cn(
        "relative flex w-full max-w-[400px] -rotate-2 flex-col gap-1 overflow-hidden rounded-[24px] p-6 transition-transform duration-300 hover:rotate-0 motion-reduce:rotate-0 sm:p-7",
        settled ? "bg-brand text-white shadow-capsule" : "neu-card text-ink",
      )}
    >
      {settled ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgb(255_255_255/0.22),transparent_55%)]"
        />
      ) : null}
      <p className={cn("relative text-[12px] font-semibold tracking-[0.16em] uppercase", settled ? "text-white/75" : TONE_TEXT[tone])}>
        {outcome.state === "refunded" ? "Amount refunded" : "Amount paid"}
      </p>
      <p className="relative font-display text-[44px] leading-none font-bold tracking-[-0.02em] tabular-nums sm:text-[56px]">
        {amount === null ? "Pending" : formatMoney(amount, currency)}
      </p>
      {code ? (
        <p className={cn("relative mt-3 text-[13.5px]", settled ? "text-white/80" : "text-console-label")}>
          Confirmation code <span className="font-semibold tabular-nums">{code}</span>
        </p>
      ) : null}
    </div>
  );
}

function Details({ outcome }: { outcome: PaymentOutcome }) {
  const { items, paidAt, method, receipt, timezone, stay } = outcome;
  const rows = [
    items.length > 0 ? (
      <DetailRow key="items" label={items.length > 1 ? "Items" : "Item"}>
        {items.join(", ")}
      </DetailRow>
    ) : null,
    paidAt ? (
      <DetailRow key="paid" label="Paid on">
        {formatPaidAt(paidAt, timezone)}
      </DetailRow>
    ) : null,
    method ? (
      <DetailRow key="method" label="Method">
        {methodLabel(method)}
      </DetailRow>
    ) : null,
    receipt ? (
      <DetailRow key="receipt" label="Receipt number">
        <span className="tabular-nums">{receipt}</span>
      </DetailRow>
    ) : null,
    stay ? (
      <DetailRow key="stay" label="Stay">
        {formatMonthDay(stay.checkIn)} to {formatMonthDay(stay.checkOut)} · {pluralize(stay.nights, "night", "nights")}
      </DetailRow>
    ) : null,
  ].filter(Boolean);

  if (rows.length === 0) return null;
  return <dl className="w-full max-w-[460px] divide-y divide-line/70 rounded-[24px] neu-well px-6 py-1">{rows}</dl>;
}

export async function PaymentComplete({ query }: { query: OutcomeQuery }) {
  const outcome = await getPaymentOutcome(query);
  const { eyebrow, title, body, icon: Icon, tone } = copyOf(outcome);
  const failed = outcome.state === "failed";

  return (
    <section className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-4 py-10 sm:min-h-0 sm:py-14">
      <div className="flex w-full max-w-[560px] animate-rise flex-col items-center gap-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-white py-1 pr-4 pl-1 text-[13.5px] font-semibold text-ink shadow-key-sm">
          <span className={cn("flex size-6 items-center justify-center rounded-full text-white", TONE_PILOT[tone])}>
            <Icon className="size-3.5" strokeWidth={3} aria-hidden />
          </span>
          {eyebrow}
        </span>
        <h1 className="font-display text-[36px] leading-[1.06] font-bold tracking-[-0.03em] text-balance text-ink sm:text-[52px]">{title}</h1>
        <p className="max-w-[460px] text-[16.5px] leading-relaxed text-pretty text-console-label">{body}</p>
        {failed ? null : <KeyCard outcome={outcome} tone={tone} />}
        {failed ? null : <Details outcome={outcome} />}
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {failed ? (
            <Button asChild size="lg">
              <Link href={outcome.code ? payHref(outcome.code) : PAYMENT_PATH}>Try again</Link>
            </Button>
          ) : null}
          {outcome.state === "waiting" ? (
            <SupportTile channel="call" phone={SUPPORT_PHONE} code={outcome.code} className={buttonVariants({ size: "lg" })}>
              Call the front desk
            </SupportTile>
          ) : null}
          <Button asChild size="lg" variant={outcome.state === "added" ? "primary" : "secondary"}>
            <Link href={GUEST_HOME_PATH}>Back to front desk</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function PaymentCompleteSkeleton() {
  return (
    <Panel>
      <div className="mx-auto h-[480px] w-full max-w-[560px] animate-pulse rounded-[40px] neu-well" aria-hidden />
    </Panel>
  );
}
