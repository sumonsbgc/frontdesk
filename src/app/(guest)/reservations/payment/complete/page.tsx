import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";

export const metadata = { title: "Payment received" };

type SearchParams = Promise<{ pending?: string; for?: string }>;

async function Outcome({ searchParams }: { searchParams: SearchParams }) {
  const { pending, for: purpose } = await searchParams;
  const waiting = pending === "1";
  const balance = purpose === "balance";

  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      {waiting ? <Clock className="size-12 text-brand" aria-hidden /> : <CheckCircle2 className="size-12 text-done" aria-hidden />}
      <h1 className="text-[22px] font-bold text-ink sm:text-[28px]">Payment received</h1>
      <p className="max-w-[420px] text-[15px] text-stone">
        {balance
          ? waiting
            ? "Your card was charged. Your extra night will show as paid in a moment."
            : "Thank you. Your extra night is paid."
          : waiting
            ? "Your card was charged. Your add-ons will show on your booking in a moment."
            : "Thank you. Your add-ons are now on your booking."}
      </p>
      <Button asChild size="lg" className="mt-2">
        <Link href={GUEST_HOME_PATH}>Back to front desk</Link>
      </Button>
    </div>
  );
}

export default function PaymentCompletePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Panel>
      <Suspense fallback={<div className="h-[260px] animate-pulse rounded-3xl bg-paper" aria-hidden />}>
        <Outcome searchParams={searchParams} />
      </Suspense>
    </Panel>
  );
}
