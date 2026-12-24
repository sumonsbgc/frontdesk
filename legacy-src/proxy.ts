import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "./lib/session";

export async function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;
	const { isAuthenticated } = await verifySession();

	if (pathname === "/") {
		if (isAuthenticated) {
			return NextResponse.redirect(new URL("/reservation/manage", request.url));
		}
	}

	if (
		pathname.startsWith("/reservation/manage") ||
		pathname.startsWith("/reservations")
	) {
		if (!isAuthenticated) {
			return NextResponse.redirect(new URL("/", request.url));
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		"/((?!api|_next/static|_next/image|favicon.ico).*)",
		"/",
		"/reservation/manage",
		"/reservations",
	],
};
