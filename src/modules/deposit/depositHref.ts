import { GUEST_HOME_PATH } from "@/lib/auth/constants";

export const depositHref = (code: string): string => `${GUEST_HOME_PATH}/${encodeURIComponent(code)}/deposit`;
