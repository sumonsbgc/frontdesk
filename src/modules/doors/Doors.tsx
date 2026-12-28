import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { getReservationAfterCheckIn } from "@/modules/reservations/services/reservations.service";
import { DoorCard } from "./components/DoorCard";
import { UnitAccess } from "./components/UnitAccess";
import { doorHold } from "./holds";
import { getDoors } from "./services/doors.service";

function Header({ code }: { code: string }) {
  return (
    <header className="flex flex-col gap-1">
      <Link
        href="/reservations"
        className="mb-4 inline-flex w-fit items-center gap-1 rounded-full key-surface py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-soft shadow-key-sm transition-[box-shadow,color] hover:text-brand active:shadow-well"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Back to front desk
      </Link>
      <h1 className="font-display text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink sm:text-[42px]">Unlock doors</h1>
      <p className="text-[14px] text-console-label">Confirmation code {code}</p>
    </header>
  );
}

export async function Doors({ code }: { code: string }) {
  const reservation = await getReservationAfterCheckIn(code);
  const access = reservation.door_access;

  if (!access?.offered) notFound();

  if (access.state !== "released") {
    const hold = doorHold(access.reason ?? "check_in_form", reservation.confirmation_code);

    return (
      <Panel className="flex flex-col gap-5 sm:gap-6">
        <Header code={reservation.confirmation_code} />
        <section className="flex flex-col items-center gap-3 rounded-[28px] neu-card px-6 py-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full neu-well text-brand">
            <LockKeyhole className="size-7" aria-hidden />
          </span>
          <h2 className="text-xl font-bold text-ink">{hold.title}</h2>
          <p className="max-w-md text-[15px] leading-snug text-console-label">{hold.body}</p>
          {hold.action ? (
            <Button asChild size="lg" className="mt-2">
              <Link href={hold.action.href}>{hold.action.label}</Link>
            </Button>
          ) : null}
        </section>
      </Panel>
    );
  }

  const { doors } = await getDoors(reservation.confirmation_code);

  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <Header code={reservation.confirmation_code} />
      <UnitAccess access={access} />
      <section aria-labelledby="doors-heading" className="flex flex-col gap-4">
        <h2 id="doors-heading" className="text-2xl font-bold text-ink sm:text-3xl">
          Unlock, go!
        </h2>
        {doors.length === 0 ? (
          <p className="rounded-[28px] neu-well p-5 text-[14px] text-console-label">
            No app-controlled doors are linked to this unit yet. Call us and we will let you in.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {doors.map((door) => (
              <DoorCard key={door.id} code={reservation.confirmation_code} door={door} />
            ))}
          </ul>
        )}
      </section>
    </Panel>
  );
}

export function DoorsSkeleton() {
  return (
    <Panel className="flex flex-col gap-5 sm:gap-6">
      <div className="h-16 w-56 animate-pulse rounded-xl neu-well" aria-hidden />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-[170px] animate-pulse rounded-2xl neu-well" />
        ))}
      </div>
    </Panel>
  );
}
