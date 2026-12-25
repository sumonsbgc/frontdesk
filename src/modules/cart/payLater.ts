import type { ApiReservation } from "@/modules/reservations/types";

export function payLaterDue(reservation: ApiReservation): number {
  const plan = reservation.pay_later?.plan;
  if (!plan || plan.status !== "active" || plan.remaining <= 0) return 0;
  return Math.min(plan.remaining, Math.max(0, reservation.money.balance_due));
}
