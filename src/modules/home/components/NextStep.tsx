import Link from "next/link";
import { ArrowRight, CircleCheck, CreditCard, DoorOpen, IdCard, LogOut, Phone } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { PAYMENT_PATH } from "@/lib/auth/constants";
import { cn, formatClock, formatMoney, formatStayDay } from "@/lib/utils";
import { pastFeeTypes, SUPPORT_PHONE } from "@/modules/catalog/addons";
import { doorHold, doorsPath } from "@/modules/doors/holds";
import { payLaterDue } from "@/modules/payment/utils/payLaterDue";
import { CheckInCallout } from "@/modules/reservation-details/components/CheckInCallout";
import type { ApiReservation } from "@/modules/reservations/types";

type Step = {
  title: string;
  body: string;
  icon: typeof CircleCheck;
  tone: "todo" | "ready";
  action: { label: string; href: string; icon: typeof ArrowRight } | null;
};

function needsCheckIn({ check_in_progress: progress }: ApiReservation): boolean {
  return progress.open && (progress.status !== "submitted" || progress.id_review === "rejected");
}

function moneyStep(reservation: ApiReservation): Step | null {
  const currency = reservation.currency.toUpperCase();
  const owed = payLaterDue(reservation);

  if (owed > 0) {
    return {
      title: `Pay ${formatMoney(owed, currency)} for your extra night`,
      body: "Pay before you check out to keep your door access.",
      icon: CreditCard,
      tone: "todo",
      action: { label: "Pay now", href: PAYMENT_PATH, icon: ArrowRight },
    };
  }

  const balanceOpen = reservation.checklist.some((item) => item.key === "balance" && item.state === "todo");
  const paidThroughChannel = reservation.pay_later?.offer.reason === "managed_by_source";
  if (!balanceOpen || paidThroughChannel || reservation.money.balance_due <= 0) return null;

  return {
    title: `${formatMoney(reservation.money.balance_due, currency)} left to pay`,
    body: "Call the front desk to pay the rest of your booking.",
    icon: CreditCard,
    tone: "todo",
    action: { label: "Call us", href: `tel:${SUPPORT_PHONE}`, icon: Phone },
  };
}

function protectionStep(reservation: ApiReservation): Step | null {
  if (!reservation.checklist.some((item) => item.key === "protection" && item.state === "todo")) return null;
  const hold = doorHold("protection_unpaid", reservation.confirmation_code);
  const doorsHere = reservation.door_access?.offered ?? false;

  return {
    title: hold.title,
    body: doorsHere ? hold.body : "Pay the damage waiver or security deposit you chose at check-in before you arrive.",
    icon: CreditCard,
    tone: "todo",
    action: hold.action ? { ...hold.action, icon: ArrowRight } : null,
  };
}

function stayStep(reservation: ApiReservation, today: string): Step | null {
  const access = reservation.door_access;
  const reason = access?.offered ? access.reason : null;

  if (reason === "id_review" || reason === "name_check" || reason === "id_unreadable") {
    const hold = doorHold(reason, reservation.confirmation_code);
    return { title: hold.title, body: hold.body, icon: IdCard, tone: "todo", action: hold.action ? { ...hold.action, icon: ArrowRight } : null };
  }
  if (today === reservation.check_out.slice(0, 10)) {
    const time = formatClock(reservation.listing?.check_out_time);
    return {
      title: "Check-out is today",
      body: `${time ? `Standard check-out is ${time}. ` : ""}Call the front desk if you need more time.`,
      icon: LogOut,
      tone: "ready",
      action: null,
    };
  }
  if (access?.state === "released") {
    return {
      title: "Your doors are ready",
      body: "Open your unit from your phone, or use your keypad code.",
      icon: DoorOpen,
      tone: "ready",
      action: { label: "Open doors", href: doorsPath(reservation.confirmation_code), icon: ArrowRight },
    };
  }
  if (today <= reservation.check_in.slice(0, 10) && !pastFeeTypes(reservation).has("early_check_in") && reservation.check_in_progress.status === "submitted") {
    const time = formatClock(reservation.listing?.check_in_time);
    return {
      title: "You’re ready to arrive",
      body: `Your check-in form is done. Check-in is ${formatStayDay(reservation.check_in)}${time ? ` from ${time}` : ""}.`,
      icon: CircleCheck,
      tone: "ready",
      action: null,
    };
  }
  return null;
}

export function NextStep({ reservation, today }: { reservation: ApiReservation; today: string }) {
  if (needsCheckIn(reservation)) return <CheckInCallout reservation={reservation} />;

  const step = moneyStep(reservation) ?? protectionStep(reservation) ?? stayStep(reservation, today);
  if (!step) return null;

  const Icon = step.icon;
  const ActionIcon = step.action?.icon ?? ArrowRight;

  return (
    <section aria-labelledby="next-step" className="flex flex-col gap-4 rounded-[28px] neu-card p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-white", step.tone === "todo" ? "bg-brand" : "bg-done")}>
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id="next-step" className="text-[17px] font-bold text-ink">
            {step.title}
          </h2>
          <p className="mt-0.5 text-[14px] leading-snug text-console-label">{step.body}</p>
        </div>
      </div>
      {step.action ? (
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href={step.action.href}>
            {step.action.label}
            <ActionIcon aria-hidden />
          </Link>
        </Button>
      ) : null}
    </section>
  );
}
