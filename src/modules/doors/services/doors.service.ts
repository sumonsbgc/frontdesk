import "server-only";

import { apiV1 } from "@/lib/api/Api";
import { callApi } from "@/lib/api/callApi";
import { envelope } from "@/lib/api/envelope";
import type { PmsEnvelope } from "@/lib/api/type";
import type { DoorsOverview, UnlockResult } from "../types";

function path(code: string): string {
  return `frontdesk/doors/${encodeURIComponent(code)}`;
}

export async function getDoors(code: string): Promise<DoorsOverview> {
  const { data } = await envelope(callApi("getDoors", () => apiV1.get<PmsEnvelope<DoorsOverview>>(path(code))));
  return data;
}

export async function unlockDoor(code: string, doorId: string): Promise<UnlockResult> {
  const { data } = await envelope(
    callApi("unlockDoor", () =>
      apiV1.post<PmsEnvelope<UnlockResult>>(`${path(code)}/${encodeURIComponent(doorId)}/unlock`, undefined, {
        timeout: 30_000,
      }),
    ),
  );
  return data;
}
