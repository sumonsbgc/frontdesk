import { PAYMENT_PATH } from "@/lib/auth/constants";
import type { ApiDoorAccess, DoorAccessHold } from "@/modules/reservations/types";

export type DoorHold = {
  title: string;
  body: string;
  action: { label: string; href: string } | null;
};

export function doorsPath(code: string): string {
  return `/reservations/${encodeURIComponent(code)}/doors`;
}

export function doorHold(reason: DoorAccessHold, code: string): DoorHold {
  const checkIn = `/reservations/${encodeURIComponent(code)}/check-in`;

  switch (reason) {
    case "pay_later_overdue":
      return {
        title: "Unlock full access",
        body: "A payment is pending on your account. Pay it and your door code unlocks straight away.",
        action: { label: "Pay now", href: PAYMENT_PATH },
      };
    case "check_in_form":
      return {
        title: "Unlock door code",
        body: "To access your unit details, please complete your check-in form.",
        action: { label: "Start check-in", href: checkIn },
      };
    case "protection_unpaid":
      return {
        title: "Damage protection isn’t paid yet",
        body: "Pay the damage waiver or security deposit you chose at check-in. Your door code unlocks after the payment.",
        action: { label: "See what to pay", href: checkIn },
      };
    case "id_unreadable":
      return {
        title: "We couldn’t read your ID",
        body: "Upload a clearer photo of your ID from your check-in form.",
        action: { label: "Open check-in", href: checkIn },
      };
    case "id_rejected":
      return {
        title: "Your ID needs another look",
        body: "We could not accept your photo ID. Upload a new one from your check-in form.",
        action: { label: "Open check-in", href: checkIn },
      };
    case "id_review":
      return {
        title: "We’re checking your new ID",
        body: "Thanks for uploading a new photo ID. Your door code unlocks as soon as our team approves it.",
        action: null,
      };
    case "name_check":
      return {
        title: "Name mismatch detected",
        body: "We’re verifying the remaining document details. You’ll be notified once the verification is complete.",
        action: null,
      };
    case "not_yet":
      return {
        title: "Unlock door code",
        body: "Your access codes will be provided after 4 PM on check-in day. Please check back later.",
        action: null,
      };
    case "stay_over":
      return {
        title: "You have checked out",
        body: "You have been checked out. Thank you for staying with us!",
        action: null,
      };
    case "not_offered":
      return {
        title: "Door code",
        body: "Your door details come from our team for this unit. Call us if you need help getting in.",
        action: null,
      };
  }
}

export function tileStatus(access: ApiDoorAccess): string {
  if (access.state === "released") return "Ready to open";
  if (access.reason === "not_yet") return "From 4 PM on check-in day";
  if (access.reason === "stay_over") return "Stay has ended";
  return "After check-in steps";
}
