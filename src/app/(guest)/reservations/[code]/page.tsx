import { Suspense } from "react";
import { ReservationDetails, ReservationDetailsSkeleton } from "@/modules/reservation-details/ReservationDetails";

export const metadata = { title: "Reservation details" };

async function DetailsFromParams({ params }: { params: PageProps<"/reservations/[code]">["params"] }) {
  const { code } = await params;
  return <ReservationDetails code={decodeURIComponent(code)} />;
}

export default function ReservationDetailsPage({ params }: PageProps<"/reservations/[code]">) {
  return (
    <Suspense fallback={<ReservationDetailsSkeleton />}>
      <DetailsFromParams params={params} />
    </Suspense>
  );
}
