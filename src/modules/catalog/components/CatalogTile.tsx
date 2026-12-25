import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { cn, formatMoney } from "@/lib/utils";
import { CHECK_IN_SLUGS, EXTEND_STAY_SLUG, sellableItems, unitPrice, type TileTarget } from "../addons";
import { ExtendStayTile, type ExtensionInCart } from "@/modules/stay/components/ExtendStayTile";
import type { ExtensionWindow } from "@/modules/stay/types";
import type { ApiAddOn } from "../types";
import type { ApiPayLaterOffer, ApiPayLaterPlan } from "@/modules/reservations/types";
import { DoorHoldDialog } from "@/modules/doors/components/DoorHoldDialog";
import { PayLaterTile } from "./PayLaterTile";
import { SupportTile } from "./SupportTile";

const TILE_SHADOW =
  "shadow-[inset_0_4px_4px_0_rgb(208_208_208/0.10),5px_5px_4px_0_rgb(174_174_192/0.10),-5px_-5px_8px_0_#fff]";

const TILE_BASE =
  "relative flex h-full flex-col items-center justify-center rounded-2xl border border-[#e0e0e0] bg-white px-3 py-6 text-center sm:py-9";

const TILE_INTERACTIVE =
  "transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

type Status = { text: string; tone: "price" | "done" | "plain" };

const ACTION_COPY: Record<string, string> = {
  "reservation-details": "View your booking",
  "call-support": "Call the frontdesk",
  "text-support": "Send us a text",
  "door-code": "After check-in steps",
  "maintenance-request": "Report an issue",
};

function statusOf(addOn: ApiAddOn, inCart: boolean, payLater: PayLaterProps | null): Status {
  if (inCart) return { text: "In your cart", tone: "done" };
  if (payLater) {
    const plan = payLater.plan;
    if (plan && plan.status === "active" && plan.remaining > 0) return { text: `${formatMoney(plan.remaining, plan.currency.toUpperCase())} ${plan.overdue ? "overdue" : "to pay"}`, tone: "price" };
    if (plan) return { text: "Paid", tone: "done" };
    return payLater.offer.state === "available" ? { text: "Night due at check-out", tone: "price" } : { text: "Not available now", tone: "plain" };
  }
  if (CHECK_IN_SLUGS.has(addOn.slug)) return { text: "Part of check-in", tone: "plain" };
  if (addOn.slug === EXTEND_STAY_SLUG) return { text: "Priced by night", tone: "price" };

  const prices = sellableItems(addOn).map(unitPrice).filter((price) => price > 0);
  if (prices.length === 0) return { text: ACTION_COPY[addOn.slug] ?? "", tone: "plain" };
  return { text: `${prices.length > 1 ? "From " : ""}${formatMoney(Math.min(...prices))}`, tone: "price" };
}

function TileBody({ addOn, inCart, payLater, statusText = null }: { addOn: ApiAddOn; inCart: boolean; payLater: PayLaterProps | null; statusText?: string | null }) {
  const status = statusText ? { text: statusText, tone: "plain" as const } : statusOf(addOn, inCart, payLater);

  return (
    <>
      {inCart ? (
        <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-brand text-white" aria-hidden>
          <ShoppingBag className="size-3.5" strokeWidth={2.5} />
        </span>
      ) : null}
      <span className="relative mb-3 block size-12 sm:size-16 lg:size-[78px]">
        {addOn.imageUrl ? (
          <Image src={addOn.imageUrl} alt="" fill sizes="(min-width: 1024px) 78px, 64px" className="object-contain" />
        ) : null}
      </span>
      <span className="text-[13px] leading-tight font-bold text-ink sm:text-base">{addOn.name}</span>
      {status.text ? (
        <span
          className={cn(
            "mt-1.5 text-[12px] font-semibold sm:text-[13px]",
            status.tone === "price" && "text-brand",
            status.tone === "done" && "text-done",
            status.tone === "plain" && "text-stone",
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

type CatalogTileProps = { addOn: ApiAddOn; inCart: boolean; target: TileTarget; extend?: ExtendProps | null; payLater?: PayLaterProps | null };

export function CatalogTile({ addOn, inCart, target, extend, payLater = null }: CatalogTileProps) {
  const body = (
    <TileBody addOn={addOn} inCart={inCart} payLater={target.kind === "pay_later" ? payLater : null} statusText={target.kind === "door" ? target.status : null} />
  );
  const interactive = cn(TILE_BASE, TILE_SHADOW, TILE_INTERACTIVE, "w-full");

  return (
    <li className="h-full">
      {target.kind === "extend" && extend ? (
        <ExtendStayTile {...extend} className={interactive}>
          {body}
        </ExtendStayTile>
      ) : target.kind === "pay_later" && payLater ? (
        <PayLaterTile {...payLater} className={interactive}>
          {body}
        </PayLaterTile>
      ) : target.kind === "support" ? (
        <SupportTile channel={target.channel} phone={target.phone} code={target.code} className={interactive}>
          {body}
        </SupportTile>
      ) : target.kind === "door" && target.hold ? (
        <DoorHoldDialog hold={target.hold} className={interactive}>
          {body}
        </DoorHoldDialog>
      ) : target.kind === "door" ? (
        <Link href={target.href} className={cn(TILE_BASE, TILE_SHADOW, TILE_INTERACTIVE)}>
          {body}
        </Link>
      ) : target.kind === "details" ? (
        <Link href={target.href} scroll={false} className={cn(TILE_BASE, TILE_SHADOW, TILE_INTERACTIVE)}>
          {body}
        </Link>
      ) : target.kind === "link" ? (
        <Link href={target.href} className={cn(TILE_BASE, TILE_SHADOW, TILE_INTERACTIVE)}>
          {body}
        </Link>
      ) : target.kind === "external" ? (
        <a href={target.href} className={cn(TILE_BASE, TILE_SHADOW, TILE_INTERACTIVE)}>
          {body}
        </a>
      ) : (
        <div className={cn(TILE_BASE, TILE_SHADOW)}>{body}</div>
      )}
    </li>
  );
}
