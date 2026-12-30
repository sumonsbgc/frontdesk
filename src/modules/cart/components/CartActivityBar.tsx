"use client";

import { useCartActivity } from "../cartActivity";

export function CartActivityBar() {
  const busy = useCartActivity();

  return (
    <div
      role="progressbar"
      aria-label="Updating your cart"
      aria-hidden={!busy}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden"
    >
      {busy ? <span className="absolute inset-y-0 w-1/3 animate-sweep rounded-full bg-brand shadow-pilot-red motion-reduce:w-full motion-reduce:animate-pulse" /> : null}
    </div>
  );
}
