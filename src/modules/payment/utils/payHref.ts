import { PAYMENT_PATH } from "@/lib/auth/constants";

type PayPageOptions = { fromCheckIn?: boolean; orderUpdated?: boolean };

export function payHref(code: string, { fromCheckIn = false, orderUpdated = false }: PayPageOptions = {}): string {
  const query = new URLSearchParams({
    booking: code,
    ...(fromCheckIn ? { from: "check-in" } : {}),
    ...(orderUpdated ? { updated: "1" } : {}),
  });
  return `${PAYMENT_PATH}?${query.toString()}`;
}
