"use client";

import { useEffect } from "react";
import { Phone, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { ErrorCode } from "@/lib/api/errors/AppError";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";

const CONNECTION_CODES = new Set<unknown>([
  ErrorCode.NETWORK_ERROR,
  ErrorCode.REQUEST_TIMEOUT,
  ErrorCode.SERVICE_UNAVAILABLE,
]);

function describe(error: unknown): string {
  const code = (error as { digest?: unknown } | null)?.digest;
  return CONNECTION_CODES.has(code)
    ? "We couldn’t reach the front desk just now. Try again in a moment."
    : "Something went wrong on our side. Try again, or call us and we will help.";
}

type PageErrorProps = { error: unknown; retry: () => void; body?: string };

export function PageError({ error, retry, body = describe(error) }: PageErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex w-full flex-1 items-center justify-center px-4 py-10">
      <section role="alert" className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[28px] neu-card px-6 py-10 text-center">
        <TriangleAlert className="size-10 text-warn" aria-hidden />
        <h1 className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-ink">This page didn’t load</h1>
        <p className="text-[15px] leading-relaxed text-console-label">{body}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={() => retry()}>
            <RotateCcw aria-hidden />
            Try again
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href={`tel:${SUPPORT_PHONE}`}>
              <Phone aria-hidden />
              (480) 331-3630
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
