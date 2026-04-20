"use server";

import { verifySession } from "@/lib/session";
import { api2 } from "@/api/Api";

type PaymentPayload = {
  reservationId: string;
  confirmationCode: string;
  amount: number;
  tax: number;
  total: number;
  cardholderName: string;
  cardNumber: string;
  expirationDate: string;
  cvc: string;
  lineItems: Array<{
    slug: string;
    title: string;
    amount: number;
    normalType: string;
  }>;
};

type PaymentResult = {
  success: boolean;
  message: string;
  data?: unknown;
};

export async function submitPayment(
  payload: PaymentPayload,
): Promise<PaymentResult> {
  const session = await verifySession();

  if (!session.isAuthenticated) {
    return {
      success: false,
      message: "Session expired. Please log in again.",
    };
  }

  try {
    const body = {
      reservation_id: payload.reservationId,
      confirmation_code: payload.confirmationCode,
      amount: payload.total,
      tax: payload.tax,
      cardholder_name: payload.cardholderName,
      card_number: payload.cardNumber.replace(/\s/g, ""),
      expiration_date: payload.expirationDate,
      cvc: payload.cvc,
      line_items: payload.lineItems.map((li) => ({
        slug: li.slug,
        title: li.title,
        amount: li.amount,
        normal_type: li.normalType,
      })),
    };

    const res = await api2.post<{ success: boolean; message: string }>(
      "update/reservation",
      body,
    );

    if (!res.success) {
      return {
        success: false,
        message: res.error ?? "Payment failed. Please try again.",
      };
    }

    return {
      success: true,
      message: "Payment processed successfully!",
      data: res.data,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return { success: false, message };
  }
}
