import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { GUEST_HOME_PATH } from "@/lib/auth/constants";

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
      <ShoppingBag className="size-8 text-mist" aria-hidden />
      <p className="font-semibold text-ink">Your cart is empty</p>
      <p className="max-w-[320px] text-[14px] text-stone">
        Pick an add-on on the front desk, like early check-in or a pet.
      </p>
      <Button asChild variant="secondary" className="mt-2">
        <Link href={GUEST_HOME_PATH}>Browse add-ons</Link>
      </Button>
    </div>
  );
}
