export interface ApiListingBrief {
  name: string | null;
  city: string | null;
  thumbnail_url: string | null;
}

export interface ApiCoveredBooking {
  id: string;
  confirmation_code: string;
  status: string;
  check_in: string;
  check_out: string;
  current: boolean;
  check_in_required: boolean;
}

export interface ApiReservationRow {
  id: string;
  confirmation_code: string;
  status: string;
  check_in: string;
  check_out: string;
  current: boolean;
  check_in_required: boolean;
  listing: ApiListingBrief | null;
}

export type ChecklistKey = "check_in_form" | "protection" | "balance" | "door_code";
export type ChecklistState = "todo" | "done" | "not_set";

export interface ApiChecklistItem {
  key: ChecklistKey;
  state: ChecklistState;
  detail: string | null;
}

export interface ApiInvoiceItem {
  id: string;
  title: string;
  stay_title?: string | null;
  amount: number;
  is_tax: boolean;
  normal_type: string | null;
  second_identifier: string | null;
  add_on_item_id: string | null;
  quantity?: number | null;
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

export type IdReview = "pending" | "approved" | "rejected";

export type ArrivalState = "expected" | "checked_in" | "checked_out";

export interface ApiCheckInDetails {
  form_submitted: boolean;
  submitted_at: string | null;
  agreement_signed: boolean;
  id_document: { submitted: boolean; type: string | null; review: IdReview | null };
  security_deposit_held: boolean;
  arrival: ArrivalState;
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
  check_in_required: boolean;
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
    pets_allowed?: boolean;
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
  stay_times?: ApiStayTimes | null;
  unit_info?: ApiUnitInfo | null;
  pay_later?: { offer: ApiPayLaterOffer; plan: ApiPayLaterPlan | null };
}

export type ApiReservationDocument = Omit<
  ApiReservation,
  | "check_in_required"
  | "current"
  | "checklist"
  | "payments"
  | "check_in_details"
  | "check_in_progress"
  | "door_access"
  | "stay_times"
  | "unit_info"
  | "pay_later"
>;

export interface ApiArrival {
  reservation_id: string;
  confirmation_code: string;
  current: boolean;
  check_in_required: boolean;
  checklist: ApiChecklistItem[];
  door_access: ApiDoorAccess;
  stay_times?: ApiStayTimes | null;
  unit_info?: ApiUnitInfo | null;
  check_in_details: ApiCheckInDetails;
  check_in_progress: ApiCheckInProgress;
  pay_later: { offer: ApiPayLaterOffer; plan: ApiPayLaterPlan | null };
}

export interface ApiUnitInfo {
  wifi_name: string | null;
  wifi_password: string | null;
  parking: string | null;
  notes: string | null;
}

export type StayTimeState = "booked" | "available" | "past" | "not_free";

export interface ApiStayTimes {
  check_in_time: string;
  check_out_time: string;
  early_check_in: { state: StayTimeState; time: string };
  late_check_out: { state: StayTimeState; time: string };
}

export interface ApiReservationPayments {
  reservation_id: string;
  payments: ApiPayment[];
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
  "not_live" | "managed_by_source" | "not_set_up" | "already_active" | "check_in_form_missing" | "outside_window";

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
  | "protection_unpaid"
  | "id_unreadable"
  | "id_rejected"
  | "id_review"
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
