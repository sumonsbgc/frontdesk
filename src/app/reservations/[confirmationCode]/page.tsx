import { Suspense } from "react";
import Reservation from "@/modules/reservations/Reservation";

interface PageProps {
  params: Promise<{ confirmationCode?: string }>;
}

const Page = async ({ params }: PageProps) => {
  return (
    <Suspense fallback={<div>Loading reservation...</div>}>
      <Reservation params={params} />
    </Suspense>
  );
};

export default Page;
