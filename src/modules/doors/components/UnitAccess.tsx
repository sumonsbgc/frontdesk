import { Home, KeyRound } from "lucide-react";
import type { ApiDoorAccess } from "@/modules/reservations/types";
import { CopyDoorCode } from "./CopyDoorCode";

export function UnitAccess({ access }: { access: ApiDoorAccess }) {
  if (!access.unit && !access.code) return null;

  return (
    <dl className="grid gap-3 rounded-2xl neu-card p-4 sm:grid-cols-2 sm:p-5">
      {access.unit ? (
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full neu-well text-console-label">
            <Home className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <dt className="text-[13px] text-console-label">Unit</dt>
            <dd className="truncate text-[16px] font-semibold text-ink">{access.unit}</dd>
          </div>
        </div>
      ) : null}
      {access.code ? (
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full neu-well text-brand">
            <KeyRound className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <dt className="text-[13px] text-console-label">Keypad code</dt>
            <dd className="font-mono text-[22px] leading-tight font-bold tracking-[0.14em] text-ink tabular-nums">{access.code}</dd>
          </div>
          <CopyDoorCode code={access.code} />
        </div>
      ) : null}
    </dl>
  );
}
