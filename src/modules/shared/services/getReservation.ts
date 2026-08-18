"use server";

import { Reservation } from "@/models/Reservation";
import { getReservationParams } from "@/lib/lib";
import { CacheTags } from "@/enum/CacheTags";
import { api2 } from "@/api/Api";

type ReservationResponse = {
  data: Reservation;
  status: number;
  success: boolean;
};

type ReservationParams = {
  pms_slug: string;
  email?: string;
  confirmationCode?: string;
};

export const getReservation = async (
  confirmationCode?: string,
): Promise<Reservation | null> => {
  try {
    const params = await buildParams(confirmationCode);
    const res = await api2.get<ReservationResponse>("get/reservation", {
      params,
      cache: "force-cache",
      next: { tags: [CacheTags.Reservation], revalidate: 3600 },
    });

    if (!res.success || !res.data) {
      console.error("Failed to fetch reservation:", res.error);
      return null;
    }

    const reservation = res.data.data;
    return reservation;
  } catch (error) {
    console.error("Error fetching reservation:", error);
    return null;
  }
};

const buildParams = async (
  confirmationCode?: string,
): Promise<ReservationParams> => {
  const args = await getReservationParams();

  const params: ReservationParams = {
    pms_slug: "guesty",
    confirmationCode,
  };

  if (params.confirmationCode) return params;

  if (args.confirmationCode) {
    params.confirmationCode = args.confirmationCode;
    delete params.email;
  } else if (args.email) {
    params.email = args.email;
    delete params.confirmationCode;
  }

  return params;
};
