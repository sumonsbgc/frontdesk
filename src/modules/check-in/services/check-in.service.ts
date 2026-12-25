import "server-only";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { AppError, ErrorCode } from "@/lib/api/errors/AppError";
import { callAsGuest, pmsAsGuest } from "@/lib/api/pms";
import type { PmsEnvelope } from "@/lib/api/type";
import { EXPIRED_SIGN_OUT_PATH } from "@/lib/auth/constants";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInStep, DocumentType } from "../types";

const UNAUTHORIZED = 401;

function path(code: string, rest = ""): string {
  return `frontdesk/reservations/${encodeURIComponent(code)}/check-in${rest}`;
}

export async function getCheckIn(code: string): Promise<ApiCheckIn> {
  try {
    const { data } = await callAsGuest("getCheckIn", () => pmsAsGuest.get<PmsEnvelope<ApiCheckIn>>(path(code)));
    return data;
  } catch (error) {
    if (error instanceof AppError && error.code === ErrorCode.NOT_FOUND) notFound();
    throw error;
  }
}

export async function saveCheckInDraft(code: string, answers: CheckInAnswers, signature: string | null | undefined, step: CheckInStep): Promise<void> {
  await callAsGuest("saveCheckInDraft", () =>
    pmsAsGuest.put<PmsEnvelope<null>>(path(code, "/draft"), {
      answers,
      step,
      ...(signature === undefined ? {} : { signature: signature ?? "" }),
    }),
  );
}

async function signerHeaders(): Promise<Record<string, string>> {
  const incoming = await headers();
  const forwarded = incoming.get("x-forwarded-for")?.split(",")[0]?.trim() || incoming.get("x-real-ip")?.trim() || "";
  const userAgent = incoming.get("user-agent")?.slice(0, 255) ?? "";
  return {
    ...(forwarded ? { "X-Guest-Ip": forwarded } : {}),
    ...(userAgent ? { "X-Guest-User-Agent": userAgent } : {}),
  };
}

export async function submitCheckIn(code: string, answers: CheckInAnswers, signature: string | null): Promise<ApiCheckIn> {
  const signer = await signerHeaders();
  const { data } = await callAsGuest("submitCheckIn", () =>
    pmsAsGuest.post<PmsEnvelope<ApiCheckIn>>(path(code), { answers, signature }, { headers: signer }),
  );
  return data;
}

export async function updateCheckIn(code: string, answers: CheckInAnswers): Promise<ApiCheckIn> {
  const { data } = await callAsGuest("updateCheckIn", () => pmsAsGuest.patch<PmsEnvelope<ApiCheckIn>>(path(code), { answers }));
  return data;
}

export async function getCheckInDocument(code: string): Promise<CheckInDocument | null> {
  const { data } = await callAsGuest("getCheckInDocument", () =>
    pmsAsGuest.get<PmsEnvelope<{ document: CheckInDocument | null }>>(path(code, "/document")),
  );
  return data.document;
}

export async function applyCheckInDocumentType(code: string, documentId: string, type: DocumentType): Promise<CheckInDocument | null> {
  const { data } = await callAsGuest("applyCheckInDocumentType", () =>
    pmsAsGuest.patch<PmsEnvelope<{ document: CheckInDocument | null }>>(path(code, `/document/${documentId}`), { document_type: type }),
  );
  return data.document;
}

export async function discardCheckInDocument(code: string, documentId: string): Promise<void> {
  await callAsGuest("discardCheckInDocument", () => pmsAsGuest.delete<PmsEnvelope<null>>(path(code, `/document/${documentId}`)));
}

export async function uploadCheckInDocument(code: string, file: File, type: DocumentType): Promise<CheckInDocument> {
  const body = new FormData();
  body.append("file", file, file.name);
  body.append("document_type", type);

  const { data } = await callAsGuest("uploadCheckInDocument", () =>
    pmsAsGuest.post<PmsEnvelope<{ document: CheckInDocument }>>(path(code, "/document"), body, { timeout: 60_000 }),
  );
  return data.document;
}

export async function downloadCheckInAgreement(code: string): Promise<ArrayBuffer | null> {
  const result = await pmsAsGuest.download(path(code, "/agreement"));
  if (result.ok) return result.bytes;
  if (result.status === UNAUTHORIZED) redirect(EXPIRED_SIGN_OUT_PATH);
  return null;
}
