import { GUEST_HOME_PATH } from "./constants";

export function reservationPath(code: string): string {
  return `${GUEST_HOME_PATH}/${encodeURIComponent(code)}`;
}

export function checkInPath(code: string): string {
  return `${reservationPath(code)}/check-in`;
}
