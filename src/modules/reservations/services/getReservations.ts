"use server";

import { getReservationParams } from "@/lib/lib";
import { CacheTags } from "@/enum/CacheTags";
import { api2 } from "@/api/Api";

import { Reservation } from "@/models/Reservation";

type ReservationResponse = {
  data: Reservation[];
  status: number;
  success: boolean;
};

type ReservationParams = {
  pms_slug: string;
  email: string;
  limit?: number;
  skip?: number;
};

export const getReservations = async (): Promise<Reservation[] | null> => {
  try {
    const params = await buildParams();
    const res = await api2.get<ReservationResponse>("get/all/reservation", {
      params,
      next: { tags: [CacheTags.Reservations], revalidate: 7200 },
    });

    console.log(res, "res in getReservations");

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

const buildParams = async (): Promise<ReservationParams> => {
  // https://stage.backend.metrofrontdesk.com/api/v2/get/all/reservation?pms_slug=guesty&limit=10&skip=0&email=sumon%40spacecats.tech
  const args = await getReservationParams();
  const params: ReservationParams = {
    pms_slug: "guesty",
    email: args.email || "",
    limit: 10,
    skip: 0,
  };

  return params;
};
