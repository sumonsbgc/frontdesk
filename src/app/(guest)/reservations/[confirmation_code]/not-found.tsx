import Link from "next/link";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";

export default function ReservationNotFound() {
  return (
    <Panel>
    <div className="mx-auto max-w-[460px] rounded-3xl border border-line bg-white p-6">
      <h1 className="font-display text-[22px] tracking-[-0.02em] text-ink">This booking isn&apos;t on your sign-in</h1>
      <p className="mt-2 text-[14.5px] text-stone">
        Check the confirmation code, or sign out and sign in with the email or code for that booking.
      </p>
      <Button asChild variant="secondary" className="mt-5">
        <Link href="/reservations">Back to front desk</Link>
      </Button>
    </div>
    </Panel>
  );
}
