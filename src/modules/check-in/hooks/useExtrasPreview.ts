"use client";

import { useEffect, useState } from "react";
import type { QuotePreview } from "@/modules/cart/services/cart.service";
import type { CartLine } from "@/modules/cart/types";
import { previewExtrasTaxAction } from "../actions/check-in.actions";
import type { ExtraItem } from "../types";

export type ExtrasPreview = { status: "none" | "loading" | "failed" } | { status: "ready"; quote: QuotePreview };

const NO_EXTRAS = "[]";
const SETTLE_MS = 250;

export function useExtrasPreview(code: string, items: ExtraItem[]): ExtrasPreview {
  const linesKey = JSON.stringify(items.map((item) => item.line));
  const [settled, setSettled] = useState<{ key: string; preview: ExtrasPreview } | null>(null);

  useEffect(() => {
    if (linesKey === NO_EXTRAS) return;
    let current = true;
    const settle = (preview: ExtrasPreview) => {
      if (current) setSettled({ key: linesKey, preview });
    };
    const timer = window.setTimeout(() => {
      previewExtrasTaxAction(code, JSON.parse(linesKey) as CartLine[])
        .then((result) => settle(result.ok ? { status: "ready", quote: result.data } : { status: "failed" }))
        .catch(() => settle({ status: "failed" }));
    }, SETTLE_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [code, linesKey]);

  if (linesKey === NO_EXTRAS) return { status: "none" };
  return settled?.key === linesKey ? settled.preview : { status: "loading" };
}
