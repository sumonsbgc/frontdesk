type PaymentReference = {
  code: string;
  paymentId: string | null;
  quoteId: string | null;
  failed?: boolean;
};

export function paymentHref(path: string, { code, paymentId, quoteId, failed = false }: PaymentReference): string {
  const query = new URLSearchParams({
    booking: code,
    ...(paymentId ? { payment: paymentId } : {}),
    ...(quoteId ? { order: quoteId } : { for: "balance" }),
    ...(failed ? { failed: "1" } : {}),
  });
  return `${path}?${query.toString()}`;
}
