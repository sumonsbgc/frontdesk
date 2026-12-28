import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { Panel } from "@/components/frontdesk/Panel";
import { formatStayDay } from "@/lib/utils";
import { getCart } from "@/modules/cart/services/cart.service";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiReservation } from "@/modules/reservations/types";
import { CheckInWizard } from "./components/CheckInWizard";
import { SubmittedCheckIn } from "./components/SubmittedCheckIn";
import { checkInExtras, extraItems, protectionItem } from "./extras";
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
  const unpaid = checkIn.open && checkIn.form === "full" ? extraItems(checkIn.answers, extras, checkIn) : [];
  const detailsHref = `/reservations/${encodeURIComponent(code)}`;

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-1">
        <Link
          href={detailsHref}
          className="mb-4 inline-flex w-fit items-center gap-1 rounded-full key-surface py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-soft shadow-key-sm transition-[box-shadow,color] hover:text-brand active:shadow-well"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Back to reservation
        </Link>
        <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Check-in form</h1>
        <p className="text-[14px] text-console-label">
          {reservation.listing?.name ?? "Your stay"} · {formatStayDay(reservation.check_in)} to{" "}
          {formatStayDay(reservation.check_out)} · Confirmation code {reservation.confirmation_code}
        </p>
      </header>

      {checkIn.status === "submitted" ? (
        <SubmittedCheckIn
          code={code}
          checkIn={checkIn}
          justSubmitted={justSubmitted}
          extrasFailed={extrasFailed}
          unpaid={unpaid}
          protectionUnpaid={checkIn.open && protectionItem(checkIn.answers, checkIn) !== null}
        />
      ) : !checkIn.open ? (
        <Closed reservation={reservation} />
      ) : checkIn.screening === "blocked" ? (
        <Blocked />
      ) : (
        <CheckInWizard code={code} checkIn={checkIn} extras={extras} />
      )}
    </Panel>
  );
}

function Closed({ reservation }: { reservation: ApiReservation }) {
  const copy = CLOSED_CHECK_IN_COPY[checkInClosedReason(reservation)];

  return (
    <section className="flex items-start gap-3 rounded-[28px] neu-card p-5 sm:p-7">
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
    <section className="flex items-start gap-3 rounded-[28px] neu-card p-5 sm:p-7">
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
