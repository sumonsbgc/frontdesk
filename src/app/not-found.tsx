import Link from "next/link";
import { Button } from "@/components/frontdesk/Button";
import { Panel } from "@/components/frontdesk/Panel";

export default function NotFound() {
  return (
    <Panel>
      <div className="mx-auto max-w-[460px] rounded-[28px] neu-card p-6">
        <h1 className="font-display text-[22px] tracking-[-0.02em] text-ink">We can&apos;t find this page</h1>
        <p className="mt-2 text-[14.5px] text-console-label">The link may be old or typed wrong. Your booking is safe on the front desk.</p>
        <Button asChild variant="secondary" className="mt-5">
          <Link href="/">Go to front desk</Link>
        </Button>
      </div>
    </Panel>
  );
}
