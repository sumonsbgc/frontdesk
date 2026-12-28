const IS_PRODUCTION = process.env.NODE_ENV === "production";
const COOKIE_PREFIX = IS_PRODUCTION ? "__Host-" : "";

export const TOKEN_COOKIE = `${COOKIE_PREFIX}fd_k`;
export const SESSION_COOKIE = `${COOKIE_PREFIX}fd_p`;
export const PENDING_COOKIE = `${COOKIE_PREFIX}fd_s`;
export const SELECTED_COOKIE = `${COOKIE_PREFIX}fd_r`;
export const CART_COOKIE = `${COOKIE_PREFIX}fd_q`;
export const APP_TOKEN_COOKIE = `${COOKIE_PREFIX}fd_a`;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: "lax" as const,
  path: "/",
};

export const EXPIRED_COOKIE = { ...COOKIE_OPTIONS, maxAge: 0 };

export const PENDING_SIGN_IN_SECONDS = 15 * 60;

export const SIGN_IN_PATH = "/";
export const GUEST_HOME_PATH = "/reservations";
export const OVERVIEW_PATH = "/reservations/overview";
export const PAYMENT_PATH = "/payment";
export const PROCESSING_PATH = "/payment/processing";
export const PAID_PATH = "/payment/complete";
export const EXPIRED_SIGN_OUT_PATH = `${SIGN_IN_PATH}?logout=1&notice=expired`;
