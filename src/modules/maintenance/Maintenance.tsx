import Link from "next/link";
import { ChevronLeft, Wrench } from "lucide-react";
import { Panel } from "@/components/frontdesk/Panel";
import { cn } from "@/lib/utils";
import { getReservationAfterCheckIn } from "@/modules/reservations/services/reservations.service";
import { MaintenanceForm } from "./components/MaintenanceForm";
import { getMaintenance } from "./services/maintenance.service";
import type { MaintenanceRequest } from "./types";

const STATUS_TONE: Record<MaintenanceRequest["status"], string> = {
  pending: "neu-well text-brand-deep",
  in_progress: "neu-well text-ink",
  resolved: "neu-well text-done",
  closed: "neu-well text-console-label",
};

function sentOn(iso: string, timeZone: string | null): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZone ?? undefined,
  }).format(new Date(iso));
}

export async function Maintenance({ code }: { code: string }) {
  const [overview, reservation] = await Promise.all([getMaintenance(code), getReservationAfterCheckIn(code)]);
  const labels = new Map(overview.types.map((type) => [type.value, type.label]));
  const timeZone = reservation.listing?.timezone ?? null;

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <header className="flex flex-col gap-1">
        <Link
          href={`/reservations/${encodeURIComponent(code)}`}
          className="mb-4 inline-flex w-fit items-center gap-1 rounded-full key-surface py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-soft shadow-key-sm transition-[box-shadow,color] hover:text-brand active:shadow-well"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Back to reservation
        </Link>
        <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Maintenance</h1>
        <p className="text-[14px] text-console-label">
          {reservation.listing?.name ?? "Your stay"} · Confirmation code {reservation.confirmation_code}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        {reservation.current ? (
          <MaintenanceForm code={code} types={overview.types} />
        ) : (
          <p className="rounded-[28px] neu-well p-5 text-[14px] text-console-label">
            This stay has ended. Call us if you still need help.
          </p>
        )}

        <section aria-labelledby="requests-heading" className="rounded-[28px] neu-card p-5 sm:p-6">
          <h2 id="requests-heading" className="text-[17px] font-bold text-ink">
            Your requests
          </h2>
          {overview.results.length === 0 ? (
            <p className="mt-2 text-[14px] text-console-label">
              Nothing reported yet. Requests you send show here with their status.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-line">
              {overview.results.map((request) => (
                <li key={request.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full neu-well text-console-label">
                    <Wrench className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14.5px] font-semibold text-ink">{request.title ?? "Maintenance request"}</p>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[12px] font-semibold",
                          STATUS_TONE[request.status],
                        )}
                      >
                        {request.status_label}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-console-label">
                      {[
                        sentOn(request.created_at, timeZone),
                        ...request.types.map((type) => labels.get(type) ?? type),
                        request.photos > 0 ? `${request.photos} photo${request.photos === 1 ? "" : "s"}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Panel>
  );
}

export function MaintenanceSkeleton() {
  return (
    <Panel className="flex flex-col gap-5">
      <div className="h-14 w-64 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]" aria-hidden>
        <div className="h-[520px] animate-pulse rounded-3xl neu-well" />
        <div className="h-[220px] animate-pulse rounded-3xl neu-well" />
      </div>
    </Panel>
  );
}
