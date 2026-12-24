import "server-only";

import jwt, { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";

import config from "./config";
import { cache } from "react";

export const encrypt = async (payload: JwtPayload) => {
	return jwt.sign(payload, config.sessionSecret as string, { expiresIn: "7d" });
};

export const decrypt = async (session: string) => {
	try {
		return jwt.verify(session, config.sessionSecret as string) as JwtPayload;
	} catch {
		return null;
	}
};

export const createSession = async (payload: JwtPayload): Promise<void> => {
	const encryptedToken = await encrypt(payload);
	console.log(encryptedToken, "encrypted token");
	const cookieStore = await cookies();
	cookieStore.set("FRONTDESK-SESSION", String(encryptedToken), {
		httpOnly: process.env.NODE_ENV === "production",
		path: "/",
		maxAge: 60 * 60 * 24 * 7, // 7 days
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
	});
};

export const verifySession = cache(async () => {
	const cookieStore = await cookies();
	const session = cookieStore.get("FRONTDESK-SESSION")?.value;

	if (!session) {
		return { isAuthenticated: false, user: null };
	}

	const user = await decrypt(session);

	if (!user || (!user._id && !user.email)) {
		return { isAuthenticated: false, user: null };
	}

	return { isAuthenticated: true, user };
});

export async function deleteSession() {
	const cookieStore = await cookies();
	cookieStore.delete("FRONTDESK-SESSION");
}
