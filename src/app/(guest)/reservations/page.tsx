import { Suspense } from "react";
import { Home, HomeSkeleton } from "@/modules/home/Home";

export const metadata = { title: "Front desk" };

type SearchParams = Promise<{ addon?: string | string[] }>;

export default function GuestHomePage({ searchParams }: { searchParams: SearchParams }) {
  const addon = searchParams.then(({ addon }) => (typeof addon === "string" ? addon : null));

  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Home addon={addon} />
    </Suspense>
  );
}
