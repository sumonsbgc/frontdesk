import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { Panel } from "@/components/frontdesk/Panel";
import { formatStayDay } from "@/lib/utils";
import { getAddOns } from "@/modules/catalog/services/catalog.service";
import { getReservation } from "@/modules/reservations/services/reservations.service";
import type { ApiReservation } from "@/modules/reservations/types";
import { CheckInWizard } from "./components/CheckInWizard";
import { SubmittedCheckIn } from "./components/SubmittedCheckIn";
import { checkInExtras } from "./extras";
import { getCheckIn } from "./services/check-in.service";
import { CLOSED_CHECK_IN_COPY, checkInClosedReason } from "./utils/closedReason";

type CheckInProps = {
  code: string;
  justSubmitted: boolean;
  extrasFailed: boolean;
};

export async function CheckIn({ code, justSubmitted, extrasFailed }: CheckInProps) {
  const [checkIn, reservation, addOns] = await Promise.all([getCheckIn(code), getReservation(code), getAddOns()]);
  const detailsHref = `/reservations/${encodeURIComponent(code)}`;

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-1">
        <Link
          href={detailsHref}
          className="mb-1 inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-stone hover:text-brand"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Back to reservation
        </Link>
        <h1 className="text-[22px] font-bold tracking-[-0.01em] text-ink sm:text-[30px]">Online check-in</h1>
        <p className="text-[14px] text-stone">
          {reservation.listing?.name ?? "Your stay"} · {formatStayDay(reservation.check_in)} to{" "}
          {formatStayDay(reservation.check_out)} · Confirmation code {reservation.confirmation_code}
        </p>
      </header>

      {checkIn.status === "submitted" ? (
        <SubmittedCheckIn code={code} checkIn={checkIn} justSubmitted={justSubmitted} extrasFailed={extrasFailed} />
      ) : !checkIn.open ? (
        <Closed reservation={reservation} />
      ) : checkIn.screening === "blocked" ? (
        <Blocked />
      ) : (
        <CheckInWizard code={code} checkIn={checkIn} extras={checkInExtras(addOns, reservation.nights)} />
      )}
    </Panel>
  );
}

function Closed({ reservation }: { reservation: ApiReservation }) {
  const copy = CLOSED_CHECK_IN_COPY[checkInClosedReason(reservation)];

  return (
    <section className="flex items-start gap-3 rounded-3xl border border-line bg-white p-5 sm:p-7">
      <Lock className="mt-0.5 size-5 shrink-0 text-stone" aria-hidden />
      <div>
        <h2 className="text-[18px] font-bold text-ink">{copy.title}</h2>
        <p className="mt-1 text-[14px] text-stone">{copy.body}</p>
      </div>
    </section>
  );
}

function Blocked() {
  return (
    <section className="flex items-start gap-3 rounded-3xl border border-line bg-white p-5 sm:p-7">
      <Lock className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
      <div>
        <h2 className="text-[18px] font-bold text-ink">We can&apos;t complete your check-in online</h2>
        <p className="mt-1 text-[14px] text-stone">Please call or text us and our team will help you.</p>
      </div>
    </section>
  );
}

export function CheckInSkeleton() {
  return (
    <Panel className="flex flex-col gap-5">
      <div className="h-16 w-72 animate-pulse rounded-xl bg-paper" aria-hidden />
      <div className="h-2 w-full animate-pulse rounded-full bg-paper" aria-hidden />
      <div className="h-[420px] animate-pulse rounded-3xl bg-paper" aria-hidden />
    </Panel>
  );
}
