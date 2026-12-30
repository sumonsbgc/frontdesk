"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { runAction } from "@/lib/api/errors/runAction";
import { formatMoney } from "@/lib/utils";
import { payWaiverInsteadAction } from "../actions/check-in.actions";

export function PayWaiverInstead({ code, price }: { code: string; price: number }) {
  const router = useRouter();
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const choose = () =>
    startTransition(async () => {
      const result = await runAction(() => payWaiverInsteadAction(code));
      setFailure(result.ok ? null : result.message);
      if (result.ok) router.push(result.data.next);
    });

  return (
    <div className="flex flex-col gap-3">
      <Button variant="secondary" size="lg" onClick={choose} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Pay the {formatMoney(price)} damage waiver instead
      </Button>
      {failure ? <FormNotice tone="error">{failure}</FormNotice> : null}
    </div>
  );
}
