"use client";

import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCardForm } from "../hooks/useCardForm";
import { useCardPayment } from "../hooks/useCardPayment";
import type { CardSession } from "../types/cardForm.types";
import type { CardPaymentDetails } from "../types/payment.types";
import { readBookingCard } from "../utils/readBookingCard";
import { unavailableReason } from "../utils/unavailableReason";
import { CardFormProblem } from "./CardFormProblem";
import { CardFormSkeleton } from "./CardFormSkeleton";
import { PayButton } from "./PayButton";
import { PaymentError } from "./PaymentError";
import { PaymentOverlay } from "./PaymentOverlay";

const CONTAINER_ID = "card-form";

type LiveCardPaymentProps = { payment: CardPaymentDetails; session: CardSession };

export function LiveCardPayment({ payment, session }: LiveCardPaymentProps) {
  const { form, isValid, problem, reload } = useCardForm({
    containerId: CONTAINER_ID,
    providerId: session.provider_id,
    nameOnCard: session.nameOnCard,
  });
  const { phase, error, pay } = useCardPayment({
    payment,
    readCard: () => readBookingCard(form, session, payment),
    onRefused: reload,
  });
  const isPreparing = form !== null && session.state === "waiting";

  if (problem) return <CardFormProblem message={problem} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-4 [overflow-anchor:none]">
      {form ? null : <CardFormSkeleton />}
      <div className={cn("overflow-hidden rounded-2xl bg-white [&_iframe]:w-full", form ? "-mx-2 sm:mx-0 sm:p-2.5" : "h-0")}>
        <div id={CONTAINER_ID} />
      </div>
      <PaymentError message={unavailableReason(session) ?? error} />
      <PayButton
        payment={payment}
        isPaying={phase !== null}
        isPreparing={isPreparing}
        isDisabled={!form || !session.ready}
        onPay={() => (isValid ? void pay() : form?.validate())}
      />
      <PaymentOverlay payment={payment} phase={phase} />
      <p className="flex items-center gap-2 text-[12px] text-console-label">
        <Lock className="size-3.5 shrink-0" aria-hidden />
        Card details are encrypted and never touch our servers.
      </p>
    </div>
  );
}
