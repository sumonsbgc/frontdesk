import Link from "next/link";
import { Clock, ShoppingBag } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";
import type { ExpiredCart } from "../services/cart.service";
import { quoteTitles } from "../quoteTitles";
import { RestoreCart } from "./RestoreCart";

type EmptyCartProps = { code: string; expired: ExpiredCart | null };

export function EmptyCart({ code, expired }: EmptyCartProps) {
  const titles = expired?.quote ? quoteTitles(expired.quote) : [];
  const Icon = expired ? Clock : ShoppingBag;

  return (
    <div className="flex flex-col items-center gap-3 rounded-[28px] neu-well px-6 py-12 text-center">
      <Icon className="size-8 text-mist" aria-hidden />
      <p className="font-semibold text-ink">{expired ? "Your cart expired" : "Your cart is empty"}</p>
      <p className="max-w-[340px] text-[14px] text-console-label">
        {expired
          ? "Prices are only held for a short time. These items were not added to your stay."
          : "Pick an add-on on the front desk, like early check-in or a pet."}
      </p>
      {titles.length > 0 ? (
        <>
          <p className="max-w-[340px] text-[14px] font-semibold text-ink">{titles.join(", ")}</p>
          <RestoreCart code={code} />
        </>
      ) : null}
      <Button asChild variant="secondary" className={titles.length > 0 ? undefined : "mt-2"}>
        <Link href={GUEST_HOME_PATH}>Browse add-ons</Link>
      </Button>
    </div>
  );
}
