import { redirect } from "next/navigation";
import { getReservation } from "../shared/services/getReservation";
import { ReservationDetail } from "./ReservationDetail";

interface PageProps {
  params: Promise<{ confirmationCode?: string }>;
}

const Reservation = async ({ params }: PageProps) => {
  const { confirmationCode } = await params;
  const reservation = await getReservation(confirmationCode);

  if (!reservation) {
    redirect("/reservations");
  }

  return <ReservationDetail reservation={reservation} />;
};

export default Reservation;
