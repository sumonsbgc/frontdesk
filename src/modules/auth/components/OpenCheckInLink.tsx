"use client";

import { useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";
import { openCheckInLink } from "../actions/auth.actions";

export function OpenCheckInLink({ code }: { code: string }) {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void openCheckInLink(code);
  }, [code]);

  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-console px-6 text-center">
      <LoaderCircle className="size-7 animate-spin text-brand" aria-hidden />
      <p className="text-[15px] font-semibold text-ink">Opening your check-in form…</p>
      <p className="text-[13px] text-console-label">Confirmation code {code}</p>
    </div>
  );
}
