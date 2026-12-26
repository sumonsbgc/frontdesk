import { Suspense } from "react";
import { ReservationDetails, ReservationDetailsSkeleton } from "@/modules/reservation-details/ReservationDetails";

export const metadata = { title: "Reservation details" };

async function DetailsFromParams({ params }: { params: PageProps<"/reservations/[confirmation_code]">["params"] }) {
  const { confirmation_code } = await params;
  return <ReservationDetails code={decodeURIComponent(confirmation_code)} />;
}

export default function ReservationDetailsPage({ params }: PageProps<"/reservations/[confirmation_code]">) {
  return (
    <Suspense fallback={<ReservationDetailsSkeleton />}>
      <DetailsFromParams params={params} />
    </Suspense>
  );
}
