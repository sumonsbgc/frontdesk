"use client";

import { useRef, type ComponentProps } from "react";
import { useLeaveWarning } from "../hooks/useLeaveWarning";
import { useLockedPage } from "../hooks/useLockedPage";
import { PAYMENT_SCREEN, PaymentStage } from "./PaymentStage";

type PaymentScreenProps = ComponentProps<typeof PaymentStage> & { warnBeforeLeaving?: boolean };

export function PaymentScreen({ warnBeforeLeaving = false, ...stage }: PaymentScreenProps) {
  const screen = useRef<HTMLDivElement>(null);
  useLockedPage(screen);
  useLeaveWarning(warnBeforeLeaving);

  return (
    <div ref={screen} tabIndex={-1} role="region" aria-label="Payment in progress" className={PAYMENT_SCREEN}>
      <PaymentStage {...stage} />
    </div>
  );
}
