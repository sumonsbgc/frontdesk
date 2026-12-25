export interface ApiListingBrief {
  name: string | null;
  city: string | null;
  thumbnail_url: string | null;
}

export interface ApiReservationRow {
  confirmation_code: string;
  status: string;
  check_in: string;
  check_out: string;
  current: boolean;
  listing: ApiListingBrief | null;
}

export type ChecklistKey = "check_in_form" | "balance" | "door_code";
export type ChecklistState = "todo" | "done" | "not_set";

export interface ApiChecklistItem {
  key: ChecklistKey;
  state: ChecklistState;
  detail: string | null;
}

export interface ApiInvoiceItem {
  id: string;
  title: string;
  amount: number;
  is_tax: boolean;
  normal_type: string | null;
}

export interface ApiPayment {
  id: string;
  kind: string;
  status: string;
  method: string | null;
  amount: number;
  refunded: number;
  refund_state: "NONE" | "PARTIAL" | "FULL";
  currency: string;
  receipt_number: string | null;
  paid_at: string | null;
  created_at: string | null;
}

export interface ApiCheckInDetails {
  form_submitted: boolean;
  submitted_at: string | null;
  agreement_signed: boolean;
  id_document: { submitted: boolean; type: string | null; verified: boolean };
  deposit_secured: boolean;
  checked_in: boolean;
  early_check_in: boolean;
  late_check_out: boolean;
  additional_guests: string[];
  pets: string[];
  vehicles: { name: string; plate: string | null }[];
}

export interface ApiReservation {
  id: string;
  confirmation_code: string;
  status: string;
  check_in: string;
  check_out: string;
  nights: number;
  check_in_at: string | null;
  check_out_at: string | null;
  guests: number;
  number_of_guests: {
    numberOfAdults: number;
    numberOfChildren: number;
    numberOfInfants: number;
    numberOfPets: number;
  };
  guest: { id: string; full_name: string | null; email: string | null; phone: string | null } | null;
  currency: string;
  money: {
    accommodation: number;
    total_fee: number;
    total_tax: number;
    total_price: number;
    total_paid: number;
    balance_due: number;
    overpaid: number;
    payment_state: "unpaid" | "partially_paid" | "paid" | string;
  };
  invoice_items: ApiInvoiceItem[];
  listing: {
    id: string;
    name: string | null;
    address: string | null;
    city: string | null;
    thumbnail_url: string | null;
    photo_url: string | null;
    timezone: string | null;
    check_in_time: string | null;
    check_out_time: string | null;
    contact_phone: string | null;
    room_type: string | null;
    property_type: string | null;
  } | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  created_at: string | null;
  current: boolean;
  checklist: ApiChecklistItem[];
  payments: ApiPayment[];
  check_in_details: ApiCheckInDetails;
  check_in_progress: ApiCheckInProgress;
  door_access?: ApiDoorAccess;
  pay_later?: { offer: ApiPayLaterOffer; plan: ApiPayLaterPlan | null };
}

export interface ApiCheckInProgress {
  status: "not_started" | "in_progress" | "submitted";
  open: boolean;
  step: number;
  steps: number;
  id_review: "pending" | "approved" | "rejected" | null;
  id_message: string | null;
}

export type PayLaterBlocker =
  | "not_live"
  | "managed_by_source"
  | "not_set_up"
  | "already_active"
  | "check_in_form_missing"
  | "outside_window";

export interface ApiPayLaterOffer {
  state: "available" | "unavailable";
  reason: PayLaterBlocker | null;
  message: string | null;
  fee: number | null;
  auto_charge: boolean;
  new_check_out: string | null;
}

export interface ApiPayLaterPlan {
  id: string;
  status: "active" | "settled" | "written_off";
  fee: number;
  deferred: number;
  paid: number;
  remaining: number;
  currency: string;
  due_on: string;
  due_at: string;
  overdue: boolean;
  settled_at: string | null;
}

export type DoorAccessState = "released" | "held";

export type DoorAccessHold =
  | "not_offered"
  | "stay_over"
  | "pay_later_overdue"
  | "check_in_form"
  | "id_rejected"
  | "id_review"
  | "verify_identity"
  | "name_check"
  | "not_yet";

export type ApiDoorAccess = {
  offered: boolean;
  state: DoorAccessState;
  reason: DoorAccessHold | null;
  available_from: string | null;
  available_until: string | null;
  mode: "immediate" | "from_check_in" | null;
  unit: string | null;
  code: string | null;
  doors: number;
};
