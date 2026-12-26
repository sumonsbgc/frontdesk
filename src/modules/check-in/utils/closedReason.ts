export type CheckInClosedReason = "not_confirmed" | "ended";

const AWAITING_CONFIRMATION = new Set(["inquiry", "reserved", "awaiting_payment"]);

export function checkInClosedReason(reservation: { status: string; check_out: string }): CheckInClosedReason {
  const today = new Date().toISOString().slice(0, 10);
  if (reservation.check_out < today) return "ended";
  return AWAITING_CONFIRMATION.has(reservation.status) ? "not_confirmed" : "ended";
}

export const CLOSED_CHECK_IN_COPY: Record<CheckInClosedReason, { title: string; body: string }> = {
  not_confirmed: {
    title: "Check-in opens once your booking is confirmed",
    body: "Your booking isn't confirmed yet. You can fill in the check-in form as soon as it is.",
  },
  ended: {
    title: "Check-in is closed",
    body: "This booking has ended or was cancelled, so the check-in form can no longer be filled in.",
  },
};
