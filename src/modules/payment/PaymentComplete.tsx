import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";

const MESSAGES = {
  balance: {
    done: "Thank you. Your extra night is paid.",
    waiting: "Your card was charged. Your extra night will show as paid in a moment.",
  },
  cart: {
    done: "Thank you. Your add-ons are now on your booking.",
    waiting: "Your card was charged. Your add-ons will show on your booking in a moment.",
  },
};

export function PaymentComplete({ balance, waiting }: { balance: boolean; waiting: boolean }) {
  const messages = balance ? MESSAGES.balance : MESSAGES.cart;

  return (
    <Panel>
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        {waiting ? (
          <Clock className="size-12 text-brand" aria-hidden />
        ) : (
          <CheckCircle2 className="size-12 text-done" aria-hidden />
        )}
        <h1 className="text-[22px] font-bold text-ink sm:text-[28px]">Payment received</h1>
        <p className="max-w-[420px] text-[15px] text-stone">{waiting ? messages.waiting : messages.done}</p>
        <Button asChild size="lg" className="mt-2">
          <Link href={GUEST_HOME_PATH}>Back to front desk</Link>
        </Button>
      </div>
    </Panel>
  );
}

export function PaymentCompleteSkeleton() {
  return (
    <Panel>
      <div className="h-[260px] animate-pulse rounded-3xl bg-paper" aria-hidden />
    </Panel>
  );
}
