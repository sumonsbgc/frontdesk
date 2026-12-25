import type { ApiDoorAccess } from "@/modules/reservations/types";

export type DoorKind = "main" | "common";

export type ApiDoor = {
  id: string;
  name: string;
  kind: DoorKind;
};

export type DoorsOverview = {
  access: ApiDoorAccess;
  doors: ApiDoor[];
};

export type UnlockResult = {
  door: string;
  press_button: boolean;
};
