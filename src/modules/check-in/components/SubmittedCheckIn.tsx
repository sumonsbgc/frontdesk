"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Loader2, Pencil } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { updateCheckInAction } from "../actions/check-in.actions";
import { contactErrors, partyErrors, type StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, ProtectionChoice } from "../types";
import { ContactFields, GuestFields, VehicleFields } from "./DetailsStep";
import { AgreementDownload } from "./AgreementDownload";
import { DocumentStep, typeLabel } from "./DocumentStep";
import { StepCard } from "./fields";

type SubmittedCheckInProps = {
  code: string;
  checkIn: ApiCheckIn;
  justSubmitted: boolean;
  extrasFailed: boolean;
};

function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Phoenix" }).format(new Date(iso));
}

export function SubmittedCheckIn({ code, checkIn, justSubmitted, extrasFailed }: SubmittedCheckInProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [answers, setAnswers] = useState<CheckInAnswers>(checkIn.answers);
  const [errors, setErrors] = useState<StepErrors>({});
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(
    justSubmitted ? { tone: "info", text: "Your check-in form is submitted. Thank you!" } : null,
  );
  const [document, setDocument] = useState<CheckInDocument | null>(checkIn.document);
  const [pending, startTransition] = useTransition();
  const canEdit = checkIn.editable.length > 0;
  const full = checkIn.form === "full";

  const replaceDocument = (next: CheckInDocument | null) => {
    setDocument(next);
    if (next?.review === "pending") setNotice({ tone: "info", text: "Thanks. Your new ID is with our team for review." });
  };

  const update = (changes: Partial<CheckInAnswers>) => setAnswers((current) => ({ ...current, ...changes }));

  const save = () => {
    const found = { ...contactErrors(answers), ...(full ? partyErrors(answers, checkIn) : {}) };
    setErrors(found);
    if (Object.keys(found).length) return;

    startTransition(async () => {
      const changes: CheckInAnswers = { email: answers.email, phone: answers.phone };
      if (full) Object.assign(changes, { has_vehicles: answers.has_vehicles, vehicles: answers.vehicles, has_guests: answers.has_guests, guests: answers.guests });
      const result = await updateCheckInAction(code, changes);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setAnswers(result.data.answers);
      setEditing(false);
      setNotice({ tone: "info", text: "Your check-in details are updated." });
      router.refresh();
    });
  };

  const vehicles = answers.has_vehicles ? (answers.vehicles ?? []).filter((vehicle) => vehicle.plate) : [];
  const guests = answers.has_guests ? (answers.guests ?? []).filter((guest) => guest.full_name) : [];

  return (
    <div className="flex flex-col gap-5">
      {notice ? <FormNotice tone={notice.tone}>{notice.text}</FormNotice> : null}
      {extrasFailed ? <FormNotice tone="error">We couldn&apos;t add your check-in extras to your order. Add them from the front desk page.</FormNotice> : null}

      <section className="flex flex-col gap-4 rounded-3xl bg-done-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-done text-white">
            <CircleCheck className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-[18px] font-bold text-ink">Check-in form submitted</h2>
            <p className="text-[14px] text-stone">
              {checkIn.submitted_at ? `Submitted ${longDate(checkIn.submitted_at)}` : "Submitted"}
              {checkIn.edited_at ? ` · Updated ${longDate(checkIn.edited_at)}` : ""}
            </p>
          </div>
        </div>
        {full ? (
          <AgreementDownload code={code} />
        ) : null}
      </section>

      {editing ? (
        <StepCard title="Update your details" description="You can change your contact details, cars and guests until check-out.">
          <ContactFields answers={answers} update={update} errors={errors} />
          {full ? (
            <>
              <VehicleFields answers={answers} update={update} errors={errors} required={checkIn.requirements.vehicles_required} max={checkIn.requirements.max_vehicles} />
              <GuestFields answers={answers} update={update} errors={errors} max={checkIn.requirements.max_guests} />
            </>
          ) : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => {
                setAnswers(checkIn.answers);
                setErrors({});
                setEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button onClick={save} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Save changes
            </Button>
          </div>
        </StepCard>
      ) : (
        <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[19px] font-bold text-ink">What you told us</h2>
            {canEdit ? (
              <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                <Pencil aria-hidden />
                Edit
              </Button>
            ) : null}
          </div>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-[14px] sm:grid-cols-2">
            <Item label="Email" value={answers.email} />
            <Item label="Phone" value={answers.phone} />
            {full ? (
              <>
                <Item label="Guests" value={guests.length ? guests.map((guest) => guest.full_name).join(", ") : "Only me"} />
                <Item label="Cars" value={vehicles.length ? vehicles.map((vehicle) => [vehicle.plate, vehicle.type].filter(Boolean).join(" · ")).join(", ") : "No car"} />
                <Item label="Pets" value={answers.has_pets ? (answers.pets ?? []).map((pet) => pet.type).join(", ") : "No pets"} />
                <Item label="Early check-in" value={answers.early_check_in ? "Yes" : "No"} />
                <Item label="Late check-out" value={answers.late_check_out ? "Yes" : "No"} />
                <Item label="Damage protection" value={protectionLabel(checkIn, answers.protection)} />
                <Item label="Photo ID" value={document ? `${typeLabel(checkIn, document.declared_type)} · ${idState(document)}` : "Not uploaded"} />
              </>
            ) : null}
          </dl>
        </section>
      )}

      {full && checkIn.open && (!document || document.review === "rejected") ? (
        <DocumentStep code={code} checkIn={checkIn} answers={answers} update={update} document={document} setDocument={replaceDocument} errors={{}} afterSubmit />
      ) : null}
    </div>
  );
}

const PROTECTION_NAMES: Record<ProtectionChoice, string> = { waiver: "Damage waiver", deposit: "Security deposit" };

function protectionLabel(checkIn: ApiCheckIn, choice: ProtectionChoice | null | undefined): string {
  if (!choice) return "Not chosen";
  const option = checkIn.protection.options.find((each) => each.value === choice);
  const name = option?.title ?? PROTECTION_NAMES[choice];
  return checkIn.protection.covered === choice ? `${name} · already on your booking` : name;
}

function idState(document: CheckInDocument): string {
  if (document.review === "approved") return "Approved";
  if (document.review === "rejected") return "Not accepted";
  return "Waiting for review";
}

function Item({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[12.5px] text-stone">{label}</dt>
      <dd className="font-medium break-words text-ink">{value || "Not given"}</dd>
    </div>
  );
}
