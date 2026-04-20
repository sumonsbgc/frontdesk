export type CartKey =
  | "extended-stay"
  | "early-check-in"
  | "late-check-out"
  | "add-pets"
  | "pay-later"
  | "security-deposit"
  | "service-request";

export type LineItem = {
  normalType: string;
  title: string;
  slug: string;
  hostawaySlug: string;
  hostawayTitle: string;
  amount: number;
  description: string;
  secondIdentifier: string;
  realizationDates: string[];
};

export type CartItem = {
  isTaken: boolean;
  amount: number;
  lineItem: LineItem | null;
  /** Extended stay extra */
  totalStay?: number;
  checkIn?: string;
  checkOut?: string;
  /** Pets extra */
  totalPets?: number;
};

export type Cart = {
  confirmationCode: string | null;
  items: Partial<Record<CartKey, CartItem>>;
  /** service-request is an array */
  serviceItems: LineItem[];
};
