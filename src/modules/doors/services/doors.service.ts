import "server-only";

import { callAsGuest, pmsAsGuest } from "@/lib/api/pms";
import type { PmsEnvelope } from "@/lib/api/type";
import type { DoorsOverview, UnlockResult } from "../types";

function path(code: string): string {
  return `frontdesk/reservations/${encodeURIComponent(code)}/doors`;
}

export async function getDoors(code: string): Promise<DoorsOverview> {
  const { data } = await callAsGuest("getDoors", () => pmsAsGuest.get<PmsEnvelope<DoorsOverview>>(path(code)));
  return data;
}

export async function unlockDoor(code: string, doorId: string): Promise<UnlockResult> {
  const { data } = await callAsGuest("unlockDoor", () =>
    pmsAsGuest.post<PmsEnvelope<UnlockResult>>(`${path(code)}/${encodeURIComponent(doorId)}/unlock`, undefined, { timeout: 30_000 }),
  );
  return data;
}
