import { IAddon } from "@/models/Addon";

type AddonSlug = "security-deposit";
type IsRecurring = "No" | "Yes";
type InvoiceItemType = "AFE" | "AF";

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

export type AddonResponse = {
	data: AddonRes[];
	status: number;
	success: boolean;
};

export interface AddonData {
	mainAddons: Map<string, IAddon>;
	verificationAddons: Map<string, IAddon>;
}
