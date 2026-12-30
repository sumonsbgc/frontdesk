"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useCartActivity } from "../cartActivity";

export function BusyRegion({ children, className }: { children: ReactNode; className?: string }) {
  const busy = useCartActivity();

  return (
    <div aria-busy={busy} className={cn("relative transition-opacity duration-200", busy && "pointer-events-none animate-pulse opacity-60", className)}>
      {children}
    </div>
  );
}
