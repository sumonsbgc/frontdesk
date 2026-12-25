import { NextResponse, type NextRequest } from "next/server";
import { EXPIRED_COOKIE, SESSION_COOKIE, SIGN_IN_PATH, TOKEN_COOKIE } from "@/lib/auth/constants";
import { unseal } from "@/lib/auth/signed";

const GUEST_AREA = "/reservations";
const BOOKING_PATH = /^\/reservations\/([A-Za-z0-9_-]{4,40})(?:\/|$)/;

function isGuestArea(pathname: string): boolean {
  return pathname === GUEST_AREA || pathname.startsWith(`${GUEST_AREA}/`);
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

function signInFirst(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const url = new URL(SIGN_IN_PATH, request.url);
  url.searchParams.set("next", `${pathname}${search}`);
  const booking = BOOKING_PATH.exec(pathname)?.[1];
  if (booking && booking !== "overview") url.searchParams.set("code", booking);
  return NextResponse.redirect(url);
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (searchParams.get("logout") === "1") return signOutNow(request);

  const signedIn =
    !!request.cookies.get(TOKEN_COOKIE)?.value && !!unseal(request.cookies.get(SESSION_COOKIE)?.value);

  if (isGuestArea(pathname) && !signedIn) return signInFirst(request);

  if ((pathname === SIGN_IN_PATH || pathname === "/verify") && signedIn && !searchParams.has("code")) {
    return NextResponse.redirect(new URL(GUEST_AREA, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/verify", "/reservations/:path*", "/checkin/:path*"],
};
