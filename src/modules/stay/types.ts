export interface ExtensionWindow {
  listingId: string;
  from: string;
  timeZone: string | null;
  currency: string;
  bookedNights: string[];
  reason: "over" | "booked" | "channel" | null;
}
