import type {
  GuestyTokenizationV3Namespace,
  GuestyTokenizationV3SubmitPayload,
  PaymentMethod,
} from "@guestyorg/tokenization-js";

export type CardFormDetails = {
  ready: boolean;
  state: "ready" | "waiting" | "failed";
  message: string | null;
  provider_id: string | null;
  listing_id: string | null;
  reservation_id: string | null;
  amount: number;
  currency: string;
  nameOnCard: string;
};

export type ReadyCardForm = CardFormDetails & {
  provider_id: string;
  listing_id: string;
  reservation_id: string;
};

export type CardFormSdk = Omit<GuestyTokenizationV3Namespace, "submit"> & {
  submit: (payload: GuestyTokenizationV3SubmitPayload) => Promise<PaymentMethod>;
};
