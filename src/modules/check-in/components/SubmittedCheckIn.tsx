"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInExtras, ExtrasSelection, ItemImages } from "../types";
import { AgreementDownload } from "./AgreementDownload";
import { DocumentStep } from "./DocumentStep";
import { ExtrasChooser } from "./ExtrasChooser";

type SubmittedCheckInProps = {
  code: string;
  checkIn: ApiCheckIn;
  justSubmitted: boolean;
  extrasFailed: boolean;
  extras: CheckInExtras;
  images: ItemImages;
  selection: ExtrasSelection;
  hasOrder: boolean;
  canChangeItems: boolean;
};

function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix" }).format(new Date(iso));
}

export function SubmittedCheckIn({ code, checkIn, justSubmitted, extrasFailed, extras, images, selection, hasOrder, canChangeItems }: SubmittedCheckInProps) {
  const [answers, setAnswers] = useState<CheckInAnswers>(checkIn.answers);
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(
    justSubmitted ? { tone: "info", text: "Your check-in form is submitted. Thank you!" } : null,
  );
  const [document, setDocument] = useState<CheckInDocument | null>(checkIn.document);
  const full = checkIn.form === "full";

  const replaceDocument = (next: CheckInDocument | null) => {
    setDocument(next);
    if (next?.review === "pending") setNotice({ tone: "info", text: "Thanks. Your new ID is with our team for review." });
  };

  const update = (changes: Partial<CheckInAnswers>) => setAnswers((current) => ({ ...current, ...changes }));

  return (
    <div className="flex flex-col gap-5">
      {notice ? <FormNotice tone={notice.tone}>{notice.text}</FormNotice> : null}
      {extrasFailed ? <FormNotice tone="error">We couldn&apos;t add your check-in items to your order. Continue below to try again.</FormNotice> : null}
      {canChangeItems ? <ExtrasChooser code={code} checkIn={checkIn} extras={extras} images={images} initial={selection} hasOrder={hasOrder} /> : <SubmittedCard code={code} checkIn={checkIn} withAgreement={full} />}

      {full && checkIn.open && (!document || document.review === "rejected") ? (
        <DocumentStep code={code} checkIn={checkIn} answers={answers} update={update} document={document} setDocument={replaceDocument} errors={{}} afterSubmit />
      ) : null}
    </div>
  );
}

type SubmittedCardProps = { code: string; checkIn: ApiCheckIn; withAgreement: boolean };

function SubmittedCard({ code, checkIn, withAgreement }: SubmittedCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-[24px] neu-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-done text-white">
          <CircleCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-[18px] font-bold text-ink">Check-in form submitted</h2>
          <p className="text-[14px] text-console-label">
            {checkIn.submitted_at ? `Submitted ${longDate(checkIn.submitted_at)}` : "Submitted"}
            {checkIn.edited_at ? ` · Updated ${longDate(checkIn.edited_at)}` : ""}
          </p>
        </div>
      </div>
      {withAgreement ? <AgreementDownload code={code} /> : null}
    </section>
  );
}
