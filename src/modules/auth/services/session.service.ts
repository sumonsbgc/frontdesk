import "server-only";

import { GUEST_HOME_PATH, PAYMENT_PATH } from "@/lib/auth/constants";
import { startGuestSession } from "@/lib/auth/guest-session";
import type { GuestSession } from "@/lib/auth/types";
import type { ApiSignedIn } from "../types";

function defaultBooking(signedIn: ApiSignedIn): string | null {
  if (signedIn.scope.reservation) return signedIn.scope.reservation;
  const bookings = signedIn.reservations ?? [];
  return (bookings.find((booking) => booking.current) ?? bookings[0])?.confirmation_code ?? null;
}

export async function openSession(signedIn: ApiSignedIn): Promise<void> {
  const session: GuestSession = {
    guest: signedIn.guest
      ? {
          id: signedIn.guest.id,
          firstName: signedIn.guest.first_name,
          fullName: signedIn.guest.full_name,
          email: signedIn.guest.email,
        }
      : null,
    scope: signedIn.scope,
  };
  await startGuestSession(signedIn.token, signedIn.expires_at, session, defaultBooking(signedIn));
}

const RETURN_PATHS = [GUEST_HOME_PATH, PAYMENT_PATH];

export function landingPath(next?: string | null): string {
  const safe = next && RETURN_PATHS.some((path) => next === path || next.startsWith(`${path}/`) || next.startsWith(`${path}?`));
  return safe ? next : GUEST_HOME_PATH;
}
