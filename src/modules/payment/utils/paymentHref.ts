type PaymentReference = {
  paymentId: string | null;
  quoteId: string | null;
  failed?: boolean;
};

export function paymentHref(path: string, { paymentId, quoteId, failed = false }: PaymentReference): string {
  const query = new URLSearchParams({
    ...(paymentId ? { payment: paymentId } : {}),
    ...(quoteId ? { order: quoteId } : { for: "balance" }),
    ...(failed ? { failed: "1" } : {}),
  });
  return `${path}?${query.toString()}`;
}
