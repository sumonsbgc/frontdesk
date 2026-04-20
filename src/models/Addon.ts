// more_fields "The security deposit and taxes will be refunded within a day after checkout"

type AddonSlug = string;
type IsRecurring = "No" | "Yes";
type InvoiceItemType = "AFE" | "AF";
export type AddonMode = "modal" | "params" | "redirect";

export type IMoreFields = {
  hostaway_slug: string;
  hostaway_title: string;
  input_type: string;
  invoice_item_type: InvoiceItemType;
  is_recurring: IsRecurring;
  price: number;
  recurring_amount: number;
  second_identifier: string;
  slug: AddonSlug;
  sub_item_description: string;
  title: string;
  validation_type: string;
};

export type AddonRes = {
  id: number;
  addon_type: string;
  description: string;
  hostaway_slug: string;
  hostaway_title: string;
  icon: string;
  invoice_item_type: InvoiceItemType;
  more_fields: IMoreFields[];
  order: number;
  price: number;
  price_type: string;
  slug: string;
  title: string;
  second_identifier: string;
};

export type IAddon = {
  id: number;
  order: number;
  icon: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  secondIdentifier: string;
  normalType: string;
  dailyPetFee: number;
  sanitizationFee: number;
  addonType: string;
  type: AddonMode;
  moreFields?: IMoreFields[];
};
