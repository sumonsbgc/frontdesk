import { Suspense } from "react";
import { GuestHeader, GuestHeaderFallback } from "@/modules/partials/GuestHeader";

export default function GuestLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<GuestHeaderFallback />}>
        <GuestHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-[1296px] flex-1 sm:px-6 sm:pt-8 sm:pb-16">{children}</main>
    </>
  );
}
