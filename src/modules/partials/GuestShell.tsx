import { Suspense, type ReactNode } from "react";
import { CartActivityBar } from "@/modules/cart/components/CartActivityBar";
import { GuestHeader, GuestHeaderFallback } from "./GuestHeader";

export function GuestShell({ children }: { children: ReactNode }) {
  return (
    <>
      <CartActivityBar />
      <Suspense fallback={<GuestHeaderFallback />}>
        <GuestHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-[1296px] flex-1 sm:px-6 sm:pt-8 sm:pb-16">{children}</main>
    </>
  );
}
