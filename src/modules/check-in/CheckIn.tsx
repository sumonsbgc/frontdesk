import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { Panel } from "@/components/frontdesk/Panel";
import { cn, formatStayDay } from "@/lib/utils";
import { cartContents, getCart } from "@/modules/cart/services/cart.service";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiReservation } from "@/modules/reservations/types";
import { CheckInWizard } from "./components/CheckInWizard";
import { SubmittedCheckIn } from "./components/SubmittedCheckIn";
import { canChangeCheckInItems, checkInExtras, hasCheckInItems, itemImages, protectionImages, startingSelection } from "./extras";
import { getCheckIn } from "./services/check-in.service";
import { CLOSED_CHECK_IN_COPY, checkInClosedReason } from "./utils/closedReason";

type CheckInProps = {
  code: string;
  justSubmitted: boolean;
  extrasFailed: boolean;
};

export async function CheckIn({ code, justSubmitted, extrasFailed }: CheckInProps) {
  const [checkIn, reservation, addOns, cart] = await Promise.all([getCheckIn(code), getReservation(code), getAddOns(), getCart(code)]);
  const extras = checkInExtras(addOns, reservation, cart?.accommodation?.nights_added ?? 0);
  const canChangeItems = canChangeCheckInItems(checkIn, extras);
  const detailsHref = reservation.check_in_required ? null : `/reservations/${encodeURIComponent(code)}`;

  return (
    <Panel className={cn("mx-auto flex flex-col gap-4 sm:gap-5", canChangeItems ? "max-w-[1120px]" : "max-w-[760px]")}>
      <header className="flex flex-col gap-1">
        {detailsHref ? (
          <Link href={detailsHref} className="-ml-1.5 inline-flex h-11 w-fit items-center gap-1 text-[14px] font-medium text-console-label transition-colors hover:text-ink">
            <ChevronLeft className="size-4" aria-hidden />
            Back to reservation
          </Link>
        ) : null}
        <h1 className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-ink sm:text-[30px]">Check-in</h1>
        <p className="text-[13.5px] text-console-label">
          {reservation.listing?.name ?? "Your stay"} · {formatStayDay(reservation.check_in)} to {formatStayDay(reservation.check_out)}
        </p>
      </header>

      {checkIn.status === "submitted" ? (
        <SubmittedCheckIn
          code={code}
          checkIn={checkIn}
          justSubmitted={justSubmitted}
          extrasFailed={extrasFailed}
          extras={extras}
          images={itemImages(addOns, checkIn.protection.options)}
          selection={startingSelection(cartContents(cart).lines, extras, checkIn)}
          hasOrder={hasCheckInItems(cartContents(cart).lines, extras, checkIn)}
          canChangeItems={canChangeItems}
        />
      ) : !checkIn.open ? (
        <Closed reservation={reservation} />
      ) : checkIn.screening === "blocked" ? (
        <Blocked />
      ) : (
        <CheckInWizard code={code} checkIn={checkIn} extras={extras} images={protectionImages(addOns, checkIn.protection.options)} />
      )}
    </Panel>
  );
}

function Closed({ reservation }: { reservation: ApiReservation }) {
  const copy = CLOSED_CHECK_IN_COPY[checkInClosedReason(reservation)];

  return (
    <section className="flex items-start gap-3 rounded-[24px] neu-card p-5 sm:p-7">
      <Lock className="mt-0.5 size-5 shrink-0 text-console-label" aria-hidden />
      <div>
        <h2 className="text-[18px] font-bold text-ink">{copy.title}</h2>
        <p className="mt-1 text-[14px] text-console-label">{copy.body}</p>
      </div>
    </section>
  );
}

function Blocked() {
  return (
    <section className="flex items-start gap-3 rounded-[24px] neu-card p-5 sm:p-7">
      <Lock className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
      <div>
        <h2 className="text-[18px] font-bold text-ink">We can&apos;t complete your check-in here</h2>
        <p className="mt-1 text-[14px] text-console-label">Please call or text us and our team will help you.</p>
      </div>
    </section>
  );
}

export function CheckInSkeleton() {
  return (
    <Panel className="flex flex-col gap-5">
      <div className="h-16 w-72 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="h-2 w-full animate-pulse rounded-full neu-well" aria-hidden />
      <div className="h-[420px] animate-pulse rounded-3xl neu-well" aria-hidden />
    </Panel>
  );
}
