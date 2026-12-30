import type { CartLine } from "@/modules/cart/types";

export interface ExtraItem {
  name: string;
  detail?: string;
  amount: number;
  line: CartLine;
}

export type CheckInStep = "details" | "agreement" | "document" | "protection" | "review";

export type ProtectionChoice = "waiver" | "deposit";

export type DocumentType = "passport" | "driving_license" | "id_card";

export interface VehicleRow {
  plate: string | null;
  type: string | null;
}

export interface GuestRow {
  full_name: string | null;
  email: string | null;
}

export interface PetRow {
  type: string | null;
}

export interface CheckInAnswers {
  email?: string | null;
  phone?: string | null;
  has_vehicles?: boolean | null;
  vehicles?: VehicleRow[];
  has_guests?: boolean | null;
  guests?: GuestRow[];
  has_pets?: boolean | null;
  no_pets_confirmed?: boolean | null;
  pets?: PetRow[];
  early_check_in?: boolean | null;
  late_check_out?: boolean | null;
  house_rules?: Record<string, boolean>;
  all_basic_rules?: boolean | null;
  all_rule_terms?: boolean | null;
  usage_agreement?: boolean | null;
  agreement_copy?: boolean | null;
  signed_name?: string | null;
  document_type?: DocumentType | null;
  protection?: ProtectionChoice | null;
}

export interface AgreementSection {
  number: string | null;
  title: string;
  body: string;
  items: string[];
}

export interface RentalAgreement {
  title: string;
  version: string;
  intro: string;
  sections: AgreementSection[];
  exhibit: { title: string; intro: string; items: string[] };
}

export interface ProtectionOption {
  value: ProtectionChoice;
  title: string;
  description: string | null;
  add_on_item_id: string;
  amount: number;
  refundable: boolean;
}

export interface CheckInDocument {
  id: string;
  declared_type: DocumentType | null;
  detected_type: DocumentType | null;
  reading: "reading" | "read" | "not_read" | "unreadable";
  review: "pending" | "approved" | "rejected" | null;
  rejection_message: string | null;
  name_check: "match" | "mismatch" | "unknown";
  filename: string | null;
  uploaded_at: string;
}

export interface ApiCheckIn {
  status: "not_started" | "in_progress" | "submitted";
  open: boolean;
  form: "full" | "short";
  steps: CheckInStep[];
  resume_step: CheckInStep;
  submitted_at: string | null;
  edited_at: string | null;
  editable: (keyof CheckInAnswers)[];
  screening: "clear" | "review_required" | "blocked";
  guest_name: string;
  requirements: {
    vehicles_required: boolean;
    max_vehicles: number;
    max_guests: number;
    max_pets: number;
    pets_allowed?: boolean;
    pet_weight_limit_lbs: number;
    document_types: { value: DocumentType; label: string }[];
    document_extensions: string[];
    document_max_kilobytes: number;
  };
  pet_types: string[];
  house_rules: { key: string; label: string }[];
  additional_rules: string[];
  agreement: RentalAgreement | null;
  protection: { covered: ProtectionChoice | null; options: ProtectionOption[]; default: ProtectionChoice | null };
  purchased: { early_check_in: boolean; late_check_out: boolean; pets: boolean };
  answers: CheckInAnswers;
  signature: string | null;
  document: CheckInDocument | null;
}

export type ProtectionImages = Partial<Record<ProtectionChoice, string>>;

export type ItemImages = ProtectionImages & Partial<Record<"pets" | "early_check_in" | "late_check_out", string>>;

export interface ExtrasSelection {
  protection: ProtectionChoice | null;
  early_check_in: boolean;
  late_check_out: boolean;
  pets: PetRow[];
}

export interface ExtrasOffer {
  protection: ProtectionOption[];
  early_check_in: boolean;
  late_check_out: boolean;
  pets: { min: number; max: number } | null;
}

export interface CheckInExtras {
  earlyCheckIn: { itemId: string; price: number } | null;
  lateCheckOut: { itemId: string; price: number } | null;
  listedPrice: { early_check_in: number | null; late_check_out: number | null };
  pets: { daily: { itemId: string; price: number }; once: { itemId: string; price: number; name: string; perPet: boolean }[]; booked: number } | null;
  nights: number;
  past: { early_check_in: boolean; late_check_out: boolean };
  taken: { early_check_in: boolean; late_check_out: boolean };
  times: { early_check_in: string | null; late_check_out: string | null };
  standard: { check_in: string | null; check_out: string | null };
}
