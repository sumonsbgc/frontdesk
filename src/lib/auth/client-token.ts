import { io } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { serverConfig } from "@/lib/config/config";
import { APP_TOKEN_COOKIE, COOKIE_OPTIONS } from "./constants";
import { decrypt, encrypt } from "./sealed-box";

const TOKEN_ENDPOINT = "/api/v1/auth/client-token";
const RENEW_BEFORE_EXPIRY_MS = 60_000;

type ClientToken = { value: string; expiresAt: number };
type TokenResponse = { access_token: string; expires_in: number };

let cached: ClientToken | null = null;
let pending: Promise<ClientToken> | null = null;

const isFresh = (token: ClientToken | null): token is ClientToken =>
	!!token && token.expiresAt - RENEW_BEFORE_EXPIRY_MS > Date.now();

async function requestToken(): Promise<ClientToken> {
	const response = await fetch(
		`${serverConfig("METRO_API_BASE_URL").replace(/\/+$/, "")}${TOKEN_ENDPOINT}`,
		{
			method: "POST",
			cache: "no-store",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({
				grant_type: serverConfig("METRO_GRANT_TYPE"),
				client_id: serverConfig("METRO_CLIENT_ID"),
				client_secret: serverConfig("METRO_CLIENT_SECRET"),
			}),
		},
	).catch((cause: unknown) => {
		throw new AppError(
			ErrorCode.NETWORK_ERROR,
			"We couldn't reach the frontdesk. Please try again in a moment.",
			{
				cause,
			},
		);
	});

	const body = (await response
		.json()
		.catch(() => null)) as TokenResponse | null;
	if (!response.ok || !body?.access_token) {
		throw new AppError(
			ErrorCode.SERVICE_UNAVAILABLE,
			"The frontdesk is briefly unavailable. Please try again in a few minutes.",
			{
				status: response.status,
				cause: body,
			},
		);
	}

	return {
		value: body.access_token,
		expiresAt: Date.now() + body.expires_in * 1000,
	};
}

async function issueClientToken(): Promise<ClientToken> {
	if (isFresh(cached)) return cached;

	pending ??= requestToken().finally(() => {
		pending = null;
	});
	cached = await pending;
	return cached;
}

function readSaved(sealed: string | undefined): ClientToken | null {
	const plain = decrypt(sealed);
	if (!plain) return null;
	try {
		const token = JSON.parse(plain) as ClientToken;
		return isFresh(token) ? token : null;
	} catch {
		return null;
	}
}

export async function clientTokenHeaders(): Promise<Record<string, string>> {
	const { cookies } = await import("next/headers");
	await io();
	const token = isFresh(cached)
		? cached.value
		: (readSaved((await cookies()).get(APP_TOKEN_COOKIE)?.value)?.value ??
			(await issueClientToken()).value);

	return { Authorization: `Bearer ${token}` };
}

export async function refreshClientToken(): Promise<void> {
	cached = null;
	await issueClientToken();
}

export async function withClientToken(
	request: NextRequest,
	response: NextResponse = NextResponse.next(),
): Promise<NextResponse> {
	if (readSaved(request.cookies.get(APP_TOKEN_COOKIE)?.value)) return response;

	try {
		const token = await issueClientToken();
		const sealed = encrypt(JSON.stringify(token));
		request.cookies.set(APP_TOKEN_COOKIE, sealed);
		const next = response.headers.has("location")
			? response
			: NextResponse.next({ request: { headers: request.headers } });
		next.cookies.set(APP_TOKEN_COOKIE, sealed, {
			...COOKIE_OPTIONS,
			maxAge: Math.max(
				0,
				Math.floor(
					(token.expiresAt - RENEW_BEFORE_EXPIRY_MS - Date.now()) / 1000,
				),
			),
		});
		return next;
	} catch (error) {
		console.error("[proxy] client token request failed", error);
		return response;
	}
}
