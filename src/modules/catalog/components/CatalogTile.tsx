import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { cn, formatMoney } from "@/lib/utils";
import { CHECK_IN_SLUGS, EXTEND_STAY_SLUG, isPerPet, sellableItems, unitPrice, type TileTarget } from "../addons";
import { ExtendStayTile, type ExtensionInCart } from "@/modules/stay/components/ExtendStayTile";
import type { ExtensionWindow } from "@/modules/stay/types";
import type { ApiAddOn } from "../types";
import type { ApiPayLaterOffer, ApiPayLaterPlan } from "@/modules/reservations/types";
import { DoorHoldDialog } from "@/modules/doors/components/DoorHoldDialog";
import { PayLaterTile } from "./PayLaterTile";
import { SupportTile } from "./SupportTile";

const KEY_BASE =
  "group relative flex h-full w-full flex-col items-center justify-start rounded-[28px] px-3 pt-7 pb-6 text-center sm:px-4 sm:pt-9 sm:pb-8";

const KEY_MOTION = "transition-[box-shadow,transform] duration-200 ease-out active:scale-[0.985] active:shadow-key-pressed";

const KEY_RAISED = cn(KEY_MOTION, "key-surface shadow-key hover:shadow-key-lift");

const KEY_PRESSED = cn(KEY_MOTION, "bg-console shadow-key-pressed");

type Pilot = "off" | "cart" | "booked";

type Status = { text: string; tone: "price" | "label" };

const ACTION_COPY: Record<string, string> = {
  "reservation-details": "Your stay, at a glance",
  "call-support": "Speak with our team",
  "text-support": "A message away",
  "door-code": "Your private entry code",
  "maintenance-request": "We'll take care of it",
};

const FEE_COPY: Record<string, string> = {
  early_check_in: "Settle in sooner",
  late_check_out: "Linger a little longer",
};

function statusOf(addOn: ApiAddOn, inCart: boolean, payLater: PayLaterProps | null, onBooking: boolean): Status {
  if (inCart) return { text: "In your cart", tone: "label" };
  if (onBooking) return { text: "On your booking", tone: "label" };
  if (payLater) {
    const plan = payLater.plan;
    if (plan && plan.status === "active" && plan.remaining > 0) return { text: `${formatMoney(plan.remaining, plan.currency.toUpperCase())} ${plan.overdue ? "overdue" : "to pay"}`, tone: "price" };
    if (plan) return { text: "Paid", tone: "label" };
    return payLater.offer.state === "available" ? { text: "Night due at check-out", tone: "label" } : { text: "Not available now", tone: "label" };
  }
  if (CHECK_IN_SLUGS.has(addOn.slug)) return { text: "Part of check-in", tone: "label" };
  if (addOn.slug === EXTEND_STAY_SLUG) return { text: addOn.tagline ?? "Stay a little longer", tone: "label" };

  const items = sellableItems(addOn);
  const prices = items.map(unitPrice).filter((price) => price > 0);
  if (prices.length === 0) return { text: addOn.tagline ?? ACTION_COPY[addOn.slug] ?? "", tone: "label" };

  const perPet = items.find(isPerPet);
  if (perPet) return { text: `${addOn.tagline ?? "Bring a companion"} · ${formatMoney(unitPrice(perPet))} a night`, tone: "label" };

  const price = `${prices.length > 1 ? "from " : ""}${formatMoney(Math.min(...prices))}`;
  const lead = addOn.tagline ?? items.map((item) => FEE_COPY[item.feeType]).find(Boolean);
  return { text: lead ? `${lead} · ${price}` : price, tone: lead ? "label" : "price" };
}

function PilotLight({ pilot }: { pilot: Pilot }) {
  if (pilot === "off") return null;

  return (
    <span
      aria-hidden
      className={cn(
        "absolute top-3.5 right-3.5 size-2 rounded-full transition-[background-color,box-shadow] duration-300 sm:top-4 sm:right-4 sm:size-2.5",
        pilot === "cart" && "bg-brand shadow-pilot-red",
        pilot === "booked" && "bg-done shadow-pilot-green",
      )}
    />
  );
}

function TileBody({ addOn, pilot, status }: { addOn: ApiAddOn; pilot: Pilot; status: Status }) {
  return (
    <>
      <PilotLight pilot={pilot} />
      <span className="mb-4 flex size-[72px] shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,var(--color-console)_68%)] shadow-well sm:mb-5 sm:size-[88px] lg:size-[100px]">
        <span className="relative block size-10 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.06] group-focus-visible:-translate-y-1 sm:size-12 lg:size-14">
          {addOn.imageUrl ? <Image src={addOn.imageUrl} alt="" fill sizes="(min-width: 1024px) 56px, 48px" className="object-contain" /> : null}
        </span>
      </span>
      <span className="font-display text-[13.5px] leading-tight font-bold tracking-[-0.01em] text-balance text-ink sm:text-[15.5px]">{addOn.name}</span>
      {status.text ? (
        <span
          className={cn(
            "mt-1.5 text-[13px] leading-snug text-balance sm:text-[14px]",
            status.tone === "price" && "font-semibold text-ink tabular-nums",
            status.tone === "label" && "text-console-label",
          )}
        >
          {status.text}
        </span>
      ) : null}
    </>
  );
}

type ExtendProps = { code: string; window: ExtensionWindow; inCart: ExtensionInCart | null; autoOpen: boolean };

type PayLaterProps = { code: string; imageUrl: string | null; offer: ApiPayLaterOffer; plan: ApiPayLaterPlan | null; inCart: boolean; cartHasOtherItems: boolean };

type CatalogTileProps = {
  addOn: ApiAddOn;
  inCart: boolean;
  onBooking?: boolean;
  order?: number;
  target: TileTarget;
  extend?: ExtendProps | null;
  payLater?: PayLaterProps | null;
  note?: string | null;
};

export function CatalogTile({ addOn, inCart, onBooking = false, order = 0, target, extend, payLater = null, note = null }: CatalogTileProps) {
  const pilot: Pilot = inCart ? "cart" : onBooking ? "booked" : "off";
  const status: Status =
    note ? { text: note, tone: "label" } : target.kind === "door" ? { text: target.status, tone: "label" } : statusOf(addOn, inCart, target.kind === "pay_later" ? payLater : null, onBooking);
  const body = <TileBody addOn={addOn} pilot={pilot} status={status} />;
  const key = cn(KEY_BASE, pilot === "off" ? KEY_RAISED : KEY_PRESSED);
  const rise: CSSProperties = { animationDelay: `${Math.min(order, 12) * 45}ms` };

  return (
    <li className="h-full animate-rise" style={rise}>
      {target.kind === "extend" && extend ? (
        <ExtendStayTile {...extend} className={key}>
          {body}
        </ExtendStayTile>
      ) : target.kind === "pay_later" && payLater ? (
        <PayLaterTile {...payLater} className={key}>
          {body}
        </PayLaterTile>
      ) : target.kind === "support" ? (
        <SupportTile channel={target.channel} phone={target.phone} code={target.code} className={key}>
          {body}
        </SupportTile>
      ) : target.kind === "door" && target.hold ? (
        <DoorHoldDialog hold={target.hold} className={key}>
          {body}
        </DoorHoldDialog>
      ) : target.kind === "door" || target.kind === "link" ? (
        <Link href={target.href} className={key}>
          {body}
        </Link>
      ) : target.kind === "details" ? (
        <Link href={target.href} scroll={false} className={key}>
          {body}
        </Link>
      ) : target.kind === "external" ? (
        <a href={target.href} className={key}>
          {body}
        </a>
      ) : (
        <div className={cn(KEY_BASE, "key-surface shadow-key")}>{body}</div>
      )}
    </li>
  );
}
