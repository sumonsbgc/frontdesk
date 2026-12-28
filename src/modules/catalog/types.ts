export interface ApiAddOnItem {
  id: string;
  name: string;
  slug: string;
  feeType: string;
  secondIdentifier: string | null;
  icon: string | null;
  imageUrl: string | null;
  description: string | null;
  amountMinor: number | null;
  percentPpm: number | null;
  frequency: "once" | "per_night" | string;
  per: "none" | "stay" | "pet" | "guest" | string;
  taxable: boolean;
  refundable: boolean;
}

export interface ApiAddOn {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  imageUrl: string | null;
  tagline?: string | null;
  description: string | null;
  kind: string;
  disabledOn: string[];
  items: ApiAddOnItem[];
}

export interface ApiInvoiceItemOptions {
  addOns: ApiAddOn[];
}
