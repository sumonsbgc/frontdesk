"use client";

import { PageError } from "@/components/frontdesk/PageError";

export default function PaymentErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <PageError
      error={error}
      retry={retry}
      body="We couldn’t load your payment details. If you already paid, call us before you pay again."
    />
  );
}
