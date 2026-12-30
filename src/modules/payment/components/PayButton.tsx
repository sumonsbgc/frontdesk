"use client";

import { useRef } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { PayBar } from "@/components/frontdesk/PayBar";
import { formatMoney } from "@/lib/utils";
import type { CardPaymentDetails } from "../types/payment.types";

type PayButtonProps = {
  payment: Pick<CardPaymentDetails, "amount" | "currency" | "mode">;
  isPaying?: boolean;
  isPreparing?: boolean;
  isDisabled?: boolean;
  onPay?: () => void;
};

export function PayButton({
  payment,
  isPaying = false,
  isPreparing = false,
  isDisabled = false,
  onPay,
}: PayButtonProps) {
  const formEnd = useRef<HTMLSpanElement>(null);
  const isWaiting = isPaying || isPreparing;
  const isHold = payment.mode === "deposit";
  const price = formatMoney(payment.amount, payment.currency);
  const icon = isWaiting ? <Loader2 className="animate-spin" aria-hidden /> : <Lock aria-hidden />;
  const progress = isPaying ? "Processing…" : isPreparing ? "Preparing…" : null;

  const payFromBar = () => {
    formEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    onPay?.();
  };

  return (
    <>
      <span ref={formEnd} aria-hidden className="-mt-4 block scroll-mb-28 lg:hidden" />
      <Button size="lg" className="max-lg:hidden" disabled={isDisabled || isPaying} onClick={onPay}>
        {icon}
        {progress ?? `${isHold ? "Hold" : "Pay"} ${price}`}
      </Button>
      <PayBar label={isHold ? "Card hold" : "Total"} amount={price}>
        <Button size="lg" className="w-full px-4" disabled={isDisabled || isPaying} onClick={payFromBar}>
          {icon}
          {progress ?? (isHold ? "Hold on card" : "Pay now")}
        </Button>
      </PayBar>
    </>
  );
}
