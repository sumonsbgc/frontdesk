"use client";

import { useEffect } from "react";

export function useLeaveWarning(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return;
    const askFirst = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", askFirst);
    return () => window.removeEventListener("beforeunload", askFirst);
  }, [isActive]);
}
