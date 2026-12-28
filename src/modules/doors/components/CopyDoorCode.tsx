"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyDoorCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Code copied" : "Copy code"}
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-console-label transition-colors hover:bg-white/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
    >
      {copied ? <Check className="size-4 text-done" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  );
}
