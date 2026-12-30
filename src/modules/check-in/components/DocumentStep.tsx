"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CircleAlert, CircleCheck, FileText, Loader2, RefreshCw, ScanLine, Upload, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { cn } from "@/lib/utils";
import {
  applyCheckInDocumentTypeAction,
  discardCheckInDocumentAction,
  refreshCheckInDocumentAction,
  uploadCheckInDocumentAction,
} from "../actions/check-in.actions";
import type { StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, DocumentType } from "../types";
import { FieldError, Select, StepCard } from "./fields";

const POLL_MS = 3000;
const POLL_LIMIT = 20;

type DocumentStepProps = {
  code: string;
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  update: (changes: Partial<CheckInAnswers>) => void;
  document: CheckInDocument | null;
  setDocument: (document: CheckInDocument | null) => void;
  errors: StepErrors;
  afterSubmit?: boolean;
};

export function typeLabel(checkIn: ApiCheckIn, type: DocumentType | null | undefined): string {
  return checkIn.requirements.document_types.find((option) => option.value === type)?.label ?? "ID";
}

export function DocumentStep({ code, checkIn, answers, update, document, setDocument, errors, afterSubmit }: DocumentStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const polls = useRef(0);
  const maxMb = Math.round(checkIn.requirements.document_max_kilobytes / 1024);
  const accept = checkIn.requirements.document_extensions.map((extension) => `.${extension}`).join(",");
  const reading = document?.reading === "reading";

  useEffect(() => {
    if (!reading) return;
    polls.current = 0;
    const timer = window.setInterval(async () => {
      polls.current += 1;
      const result = await runAction(() => refreshCheckInDocumentAction(code));
      if (result.ok && result.data) setDocument(result.data);
      if (polls.current >= POLL_LIMIT || (result.ok && result.data?.reading !== "reading")) window.clearInterval(timer);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [code, reading, setDocument]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    if (!answers.document_type) {
      setError("Choose the type of ID first.");
      return;
    }
    if (file.size > checkIn.requirements.document_max_kilobytes * 1024) {
      setError(`The file is larger than ${maxMb} MB.`);
      return;
    }

    setError(null);
    setUploading(true);
    setPreview(file.type.startsWith("image/") && !/heic|heif/i.test(file.type) ? URL.createObjectURL(file) : null);
    const form = new FormData();
    form.append("file", file);
    form.append("document_type", answers.document_type);
    const result = await runAction(() => uploadCheckInDocumentAction(code, form));
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (result.ok) setDocument(result.data);
    else {
      setError(result.message);
      setPreview(null);
    }
  };

  const useDetected = () =>
    startTransition(async () => {
      const detected = document?.detected_type;
      if (!detected) return;
      const result = await runAction(() => applyCheckInDocumentTypeAction(code, document.id, detected));
      if (result.ok) {
        update({ document_type: detected });
        setDocument(result.data);
      } else setError(result.message);
    });

  const remove = () =>
    startTransition(async () => {
      if (!document) return;
      const result = await runAction(() => discardCheckInDocumentAction(code, document.id));
      if (result.ok) {
        setDocument(null);
        setPreview(null);
      } else setError(result.message);
    });

  const rejected = document?.review === "rejected";
  const replaceable = !document || rejected || document.reading === "unreadable" || (!afterSubmit && document.review === "pending");
  const mismatch = document && document.detected_type && answers.document_type && document.detected_type !== answers.document_type;

  return (
    <StepCard
      title={afterSubmit ? "Upload a new photo ID" : "Photo ID"}
      description="Upload a valid government-issued photo ID: a driving license, passport or national ID card. The name should match the booking."
    >
      <Select
        label="Type of ID"
        value={answers.document_type}
        onChange={(value) => update({ document_type: checkIn.requirements.document_types.find((option) => option.value === value)?.value ?? null })}
        placeholder="Choose the type of ID"
        options={checkIn.requirements.document_types}
        invalid={Boolean(errors.document) && !answers.document_type}
        disabled={uploading || (Boolean(document) && !replaceable)}
      />

      {rejected ? (
        <Notice tone="error" icon={CircleAlert}>
          Your last ID was not accepted{document?.rejection_message ? `: ${document.rejection_message}` : "."} Upload a new photo.
        </Notice>
      ) : null}

      {document && !rejected ? (
        <div className="flex items-center gap-4 rounded-2xl neu-well p-3">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl key-surface">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Your ID" className="size-full object-cover" />
            ) : (
              <FileText className="size-6 text-console-label" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-ink">{document.filename ?? "Your ID"}</p>
            <ReadingStatus document={document} />
          </div>
          {replaceable && document.review === "pending" ? (
            <button type="button" onClick={remove} disabled={pending} aria-label="Remove this ID" className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-console-label hover:bg-white/60 hover:text-brand disabled:cursor-default">
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <X className="size-4" aria-hidden />}
            </button>
          ) : null}
        </div>
      ) : null}

      {mismatch && document?.detected_type ? (
        <Notice tone="warn" icon={ScanLine}>
          <span>
            This looks like a {typeLabel(checkIn, document.detected_type).toLowerCase()}, not a {typeLabel(checkIn, answers.document_type).toLowerCase()}.
          </span>
          <span className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" onClick={useDetected} disabled={pending}>
              Use {typeLabel(checkIn, document.detected_type).toLowerCase()}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()} disabled={pending || uploading}>
              Upload another photo
            </Button>
          </span>
        </Notice>
      ) : null}

      {document?.reading === "unreadable" ? (
        <Notice tone="error" icon={CircleAlert}>
          We couldn&apos;t read this photo. Take a clear, well-lit photo of the whole ID with no glare and upload it again.
        </Notice>
      ) : null}

      {document?.name_check === "mismatch" && !mismatch ? (
        <Notice tone="warn" icon={CircleAlert}>
          The name on this ID doesn&apos;t match the booking name, {checkIn.guest_name}. You can continue; our team will review it before your door code is released.
        </Notice>
      ) : null}

      {replaceable ? (
        <div className="flex flex-col gap-2">
          <input ref={inputRef} type="file" accept={accept} className="sr-only" id="check-in-id-file" onChange={(event) => choose(event.target.files?.[0])} disabled={uploading} />
          <label
            htmlFor="check-in-id-file"
            className={cn(
              "flex flex-col items-center justify-center gap-1.5 rounded-2xl neu-well px-4 py-7 text-center transition-shadow",
              uploading || !answers.document_type ? "cursor-default text-mist" : "cursor-pointer text-ink hover:text-brand",
              errors.document && !document ? "outline-2 outline-brand" : null,
            )}
          >
            <span className="mb-1 flex size-12 items-center justify-center rounded-full key-surface shadow-key-sm">
              {uploading ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Upload className="size-5" aria-hidden />}
            </span>
            <span className="text-[15px] font-semibold">{uploading ? "Uploading your ID" : document ? "Upload a different photo" : "Take or choose a photo"}</span>
            <span className="text-[13px] text-console-label">
              {answers.document_type ? `JPG, PNG, WEBP, HEIC or PDF, up to ${maxMb} MB` : "Choose the type of ID first"}
            </span>
          </label>
        </div>
      ) : null}

      <FieldError message={error ?? errors.document} />
    </StepCard>
  );
}

function ReadingStatus({ document }: { document: CheckInDocument }) {
  if (document.review === "approved") return <StatusLine icon={CircleCheck} tone="done">Approved by our team</StatusLine>;

  switch (document.reading) {
    case "reading":
      return <StatusLine icon={RefreshCw} tone="plain" spin>Checking your ID</StatusLine>;
    case "read":
      return <StatusLine icon={CircleCheck} tone="done">Uploaded and read</StatusLine>;
    case "unreadable":
      return <StatusLine icon={CircleAlert} tone="error">Could not be read</StatusLine>;
    default:
      return <StatusLine icon={CircleCheck} tone="done">Uploaded. Our team will check it.</StatusLine>;
  }
}

function StatusLine({ icon: Icon, tone, spin, children }: { icon: typeof CircleCheck; tone: "done" | "error" | "plain"; spin?: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("mt-0.5 flex items-center gap-1.5 text-[13px]", tone === "done" ? "text-done" : tone === "error" ? "text-brand" : "text-console-label")}>
      <Icon className={cn("size-3.5", spin ? "animate-spin" : null)} aria-hidden />
      {children}
    </p>
  );
}

function Notice({ tone, icon: Icon, children }: { tone: "warn" | "error"; icon: typeof CircleAlert; children: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-2xl neu-well px-3.5 py-3 text-[13px] leading-snug", tone === "error" ? "text-brand-deep" : "text-warn")}>
      <Icon className="mt-px size-4 shrink-0" aria-hidden />
      <div className="flex flex-col">{children}</div>
    </div>
  );
}
