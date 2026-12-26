import type { ApiChargeQuote } from "@/modules/cart/types";
import type { ExtensionInCart } from "./components/ExtendStayTile";

export function extensionInCart(cart: ApiChargeQuote | null): ExtensionInCart | null {
  if (!cart?.accommodation || cart.pay_later) return null;
  return { checkOut: cart.accommodation.check_out, nights: cart.accommodation.nights_added, amount: cart.accommodation.amount };
}
