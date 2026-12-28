import "server-only";

import { callApi } from "@/lib/http/callApi";
import { guestApi } from "@/lib/http/guestApi";
import type { PmsEnvelope } from "@/lib/http/types";
import type { DoorsOverview, UnlockResult } from "../types";

function path(code: string): string {
  return `frontdesk/doors/${encodeURIComponent(code)}`;
}

export async function getDoors(code: string): Promise<DoorsOverview> {
  const { data } = await callApi("getDoors", guestApi.get<PmsEnvelope<DoorsOverview>>(path(code)));
  return data;
}

export async function unlockDoor(code: string, doorId: string): Promise<UnlockResult> {
  const { data } = await callApi(
    "unlockDoor",
    guestApi.post<PmsEnvelope<UnlockResult>>(`${path(code)}/${encodeURIComponent(doorId)}/unlock`),
  );
  return data;
}
