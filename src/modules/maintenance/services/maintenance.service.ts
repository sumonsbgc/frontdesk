import "server-only";

import { apiV1 } from "@/lib/api/Api";
import { callApi } from "@/lib/api/callApi";
import { envelope } from "@/lib/api/envelope";
import type { PmsEnvelope } from "@/lib/api/type";
import type { MaintenanceOverview } from "../types";

function path(code: string): string {
  return `frontdesk/maintenance/${encodeURIComponent(code)}`;
}

export async function getMaintenance(code: string): Promise<MaintenanceOverview> {
  const { data } = await envelope(
    callApi("getMaintenance", () => apiV1.get<PmsEnvelope<MaintenanceOverview>>(path(code))),
  );
  return data;
}

export type MaintenanceInput = {
  title: string;
  description: string;
  types: string[];
  roomNumber: string;
  photos: File[];
};

export async function sendMaintenance(code: string, input: MaintenanceInput): Promise<string> {
  const body = new FormData();
  body.append("title", input.title);
  body.append("description", input.description);
  input.types.forEach((type) => body.append("types[]", type));
  if (input.roomNumber) body.append("room_number", input.roomNumber);
  input.photos.forEach((photo) => body.append("photos[]", photo, photo.name));

  const { message } = await envelope(
    callApi("sendMaintenance", () => apiV1.post<PmsEnvelope<{ id: string }>>(path(code), body, { timeout: 60_000 })),
  );
  return message;
}
