import { NextResponse, type NextRequest } from "next/server";
import { EXPIRED_COOKIE, SESSION_COOKIE, SIGN_IN_PATH, TOKEN_COOKIE } from "@/lib/auth/constants";
import { withClientToken } from "@/lib/auth/client-token";
import { unseal } from "@/lib/auth/signed";
import type { GuestSession } from "@/lib/auth/types";

const GUEST_AREA = "/reservations";
const SIGNED_IN_AREAS = [GUEST_AREA, "/payment"];
const BOOKING_PATH = /^\/reservations\/([A-Za-z0-9_-]{4,40})(?:\/|$)/;

function isGuestArea(pathname: string): boolean {
  return SIGNED_IN_AREAS.some((area) => pathname === area || pathname.startsWith(`${area}/`));
}

function signOutNow(request: NextRequest) {
  const url = new URL(SIGN_IN_PATH, request.url);
  const notice = request.nextUrl.searchParams.get("notice");
  if (notice) url.searchParams.set("notice", notice);
  const response = NextResponse.redirect(url);
  response.cookies.set(TOKEN_COOKIE, "", EXPIRED_COOKIE);
  response.cookies.set(SESSION_COOKIE, "", EXPIRED_COOKIE);
  return response;
}

const CHECK_IN_PATH = /^\/reservations\/([A-Za-z0-9_-]{4,40})\/check-in\/?$/;

function switchToBooking(request: NextRequest, confirmationCode: string) {
  return NextResponse.redirect(new URL(`/checkin/${confirmationCode}`, request.url));
}

function coversBooking(session: GuestSession, confirmationCode: string): boolean {
  const covered = session.scope.reservation;
  return covered === null || covered.toUpperCase() === confirmationCode.toUpperCase();
}

function signInFirst(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const checkInBooking = CHECK_IN_PATH.exec(pathname)?.[1];
  if (checkInBooking) return switchToBooking(request, checkInBooking);
  const url = new URL(SIGN_IN_PATH, request.url);
  url.searchParams.set("next", `${pathname}${search}`);
  const booking = BOOKING_PATH.exec(pathname)?.[1];
  if (booking && booking !== "overview") url.searchParams.set("confirmation_code", booking);
  return NextResponse.redirect(url);
}

function route(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;

  if (searchParams.get("logout") === "1") return signOutNow(request);

  const session = unseal<GuestSession>(request.cookies.get(SESSION_COOKIE)?.value);
  const signedIn = !!request.cookies.get(TOKEN_COOKIE)?.value && !!session;

  if (isGuestArea(pathname) && !signedIn) return signInFirst(request);

  const otherBooking = BOOKING_PATH.exec(pathname)?.[1];
  if (session && otherBooking && otherBooking !== "overview" && !coversBooking(session, otherBooking)) {
    return switchToBooking(request, otherBooking);
  }

  const mustSeeSignIn = searchParams.has("confirmation_code") || searchParams.has("notice");
  if ((pathname === SIGN_IN_PATH || pathname === "/verify") && signedIn && !mustSeeSignIn) {
    return NextResponse.redirect(new URL(GUEST_AREA, request.url));
  }

  return NextResponse.next();
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  return withClientToken(request, route(request));
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|.*\\.(?:js|css|png|jpg|jpeg|svg|gif|ico|webp|woff|woff2|ttf|otf|eot)$).*)",
  ],
};
