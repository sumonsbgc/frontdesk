import type { ApiChargeQuote } from "./types";

export function quoteTitles(quote: ApiChargeQuote): string[] {
  if (quote.pay_later) return ["Extra night, pay later"];
  return [...(quote.accommodation ? ["Extend stay"] : []), ...quote.items.map((item) => item.title)];
}
