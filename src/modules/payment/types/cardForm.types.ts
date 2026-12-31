export type CardSession = {
  ready: boolean;
  mode: "live" | "sandbox";
  state: "ready" | "waiting" | "failed";
  message: string | null;
  provider_id: string | null;
  listing_id: string | null;
  reservation_id: string | null;
  nameOnCard: string;
};

export type CardReading = { token: string | null; problem: null } | { token: null; problem: string };
