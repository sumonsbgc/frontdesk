"use client";

import { useState, useTransition } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { downloadCheckInAgreementAction } from "../actions/check-in.actions";

function saveFile(filename: string, base64: string) {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AgreementDownload({ code }: { code: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const download = () =>
    startTransition(async () => {
      setError(null);
      const result = await runAction(() => downloadCheckInAgreementAction(code));
      if (result.ok) saveFile(result.data.filename, result.data.base64);
      else setError(result.message);
    });

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Button variant="secondary" onClick={download} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
        Signed agreement
      </Button>
      {error ? (
        <p role="alert" className="text-[13px] text-brand">
          {error}
        </p>
      ) : null}
    </div>
  );
}
