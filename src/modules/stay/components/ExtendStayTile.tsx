"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { DateRangePicker, fromDayKey, toDayKey, useBreakpoint, type DateRangePickerRef, type DateRangePickerValue } from "aark-datepicker";
import { ArrowRight, CalendarPlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import type { ActionResult } from "@/lib/api/errors/AppError";
import { runAction } from "@/lib/api/errors/runAction";
import { OVERVIEW_PATH } from "@/lib/auth/constants";
import { formatMoney, pluralize } from "@/lib/utils";
import { extendStay, removeExtension } from "@/modules/cart/actions/cart.actions";
import { useCartActivityWhile } from "@/modules/cart/cartActivity";
import { refreshBookedNightsAction } from "../actions/extension.actions";
import { EXTENSION_PRESETS, MAX_EXTRA_NIGHTS, nightsBetween } from "../stayLengths";
import type { ExtensionWindow } from "../types";

export type ExtensionInCart = {
  checkOut: string;
  nights: number;
  amount: number;
};

type ExtendStayTileProps = {
  code: string;
  window: ExtensionWindow;
  inCart: ExtensionInCart | null;
  autoOpen: boolean;
  className: string;
  children: ReactNode;
};

const REFRESH_AFTER_MS = 30_000;

const CLOSED_COPY: Record<NonNullable<ExtensionWindow["reason"]>, string> = {
  over: "This stay can no longer be extended here. Call the front desk if you need more time.",
  channel: "You booked through a booking site, so our team extends this stay for you. Call the front desk to add nights.",
  booked: "The next night is already booked, so this stay can't be extended. Call the front desk if you need help.",
};

function longDate(day: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

function useBookedNights(code: string, initial: string[]) {
  const [bookedNights, setBookedNights] = useState(initial);
  const lastRefresh = useRef(0);
  const inFlight = useRef(false);

  const refresh = async () => {
    const now = Date.now();
    if (inFlight.current || now - lastRefresh.current < REFRESH_AFTER_MS) return;
    inFlight.current = true;
    lastRefresh.current = now;
    try {
      const fresh = await refreshBookedNightsAction(code);
      if (fresh) setBookedNights(fresh);
    } finally {
      inFlight.current = false;
    }
  };

  return { bookedNights, refresh };
}

export function ExtendStayTile({ code, window, inCart, autoOpen, className, children }: ExtendStayTileProps) {
  const timeZone = window.timeZone ?? undefined;
  const picker = useRef<DateRangePickerRef>(null);
  const [picked, setPicked] = useState<string | null>(inCart?.checkOut ?? null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  useCartActivityWhile(pending);
  const breakpoint = useBreakpoint();
  const { bookedNights, refresh } = useBookedNights(code, window.bookedNights);
  const unavailableDates = Object.fromEntries(bookedNights.map((day) => [day, "unavailable" as const]));

  useEffect(() => {
    if (autoOpen) picker.current?.focusCheckOut();
  }, [autoOpen]);

  const value: DateRangePickerValue = {
    checkIn: fromDayKey(window.from, timeZone),
    checkOut: picked ? fromDayKey(picked, timeZone) : null,
  };

  const pick = (checkOut: string | null) => {
    setPicked(checkOut && checkOut > window.from ? checkOut : null);
    setError(null);
  };

  const choose = (next: DateRangePickerValue) => pick(next.checkOut ? toDayKey(next.checkOut, timeZone) : null);

  const run = (action: () => Promise<ActionResult<unknown>>) =>
    startTransition(async () => {
      const result = await runAction(action);
      setError(result.ok ? null : result.message);
    });

  const nights = picked ? nightsBetween(window.from, picked) : 0;
  const changed = picked !== null && picked !== inCart?.checkOut;
  const closed = window.reason !== null && !inCart;

  const footer = (
    <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="min-w-0 text-start">
        {pending ? (
          <div className="flex flex-col gap-2" role="status" aria-label="Updating your cart">
            <span className="h-4 w-44 animate-pulse rounded-full neu-well" />
            <span className="h-3 w-60 max-w-full animate-pulse rounded-full neu-well" />
          </div>
        ) : closed && window.reason ? (
          <p className="text-[14px] text-console-label">{CLOSED_COPY[window.reason]}</p>
        ) : inCart && !changed ? (
          <>
            <p className="font-semibold text-ink">In your cart: {pluralize(inCart.nights, "extra night", "extra nights")}</p>
            <p className="text-[13.5px] text-console-label">
              Check out {longDate(inCart.checkOut)} · {formatMoney(inCart.amount, window.currency)} before tax
            </p>
          </>
        ) : picked ? (
          <>
            <p className="font-semibold text-ink">{pluralize(nights, "extra night", "extra nights")}</p>
            <p className="text-[13.5px] text-console-label">New check-out {longDate(picked)}</p>
          </>
        ) : (
          <>
            <p className="font-semibold text-ink">You check out on {longDate(window.from)}</p>
            <p className="text-[13.5px] text-console-label">Pick a day or choose how much longer to stay.</p>
          </>
        )}
        {error ? (
          <p role="alert" className="mt-1 text-[13.5px] text-brand-deep">
            {error}
          </p>
        ) : null}
      </div>

      {inCart && !changed ? (
        <div className="flex shrink-0 items-center gap-2">
          <Button type="button" variant="secondary" size="md" disabled={pending} onClick={() => run(() => removeExtension(code))}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
            {pending ? "Removing…" : "Remove"}
          </Button>
          <Button asChild size="md">
            <Link href={OVERVIEW_PATH}>
              Review order
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      ) : closed ? null : (
        <Button type="button" size="md" className="shrink-0" disabled={!changed || pending} onClick={() => picked && run(() => extendStay(code, picked))}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <CalendarPlus aria-hidden />}
          {pending ? "Adding…" : changed ? `Add ${pluralize(nights, "night", "nights")} to cart` : "Add to cart"}
        </Button>
      )}
    </div>
  );

  return (
    <DateRangePicker
      ref={picker}
      className="h-full"
      presentation={breakpoint === "mobile" ? "sheet" : "modal"}
      value={value}
      onChange={choose}
      timezone={timeZone}
      locale="en-US"
      validation={{
        maximumStay: MAX_EXTRA_NIGHTS,
        customRule: (date, current) => {
          const day = toDayKey(date, timeZone);
          return day < window.from || (day === window.from && current.checkIn !== null);
        },
        messages: {
          custom: "Before your new check-out",
          maximumStay: `Up to ${MAX_EXTRA_NIGHTS} extra nights at a time`,
          unavailable: "Already booked",
        },
      }}
      availability={{ unavailableDates, unavailableMeans: "night" }}
      openState={{
        onOpenChange: (open) => {
          if (open) void refresh();
        },
      }}
      presets={closed ? undefined : EXTENSION_PRESETS}
      flexible
      labels={{
        dialog: "Extend your stay",
        title: "Extend your stay",
        checkIn: "Current check-out",
        checkOut: "New check-out",
        presetGroups: "Extend by",
        flexibleTitle: "How much longer would you like to stay?",
        presetUnavailable: "Not available",
      }}
      calendar={breakpoint === "mobile" ? { weekStartsOn: 0 } : { weekStartsOn: 0, numberOfMonths: 2 }}
      panelFooter={footer}
      sheetFooter={footer}
      dismissOnBackdrop
      closeOnComplete={false}
      renderTrigger={(api) => (
        <button
          ref={api.setCheckOutNode}
          type="button"
          onClick={() => api.openField("checkOut")}
          aria-haspopup="dialog"
          aria-expanded={api.isOpen}
          className={className}
        >
          {children}
        </button>
      )}
    />
  );
}
