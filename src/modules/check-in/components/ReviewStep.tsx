"use client";

import { cn, formatMoney, pluralize } from "@/lib/utils";
import { petCount } from "../extras";
import type { ExtrasPreview } from "../hooks/useExtrasPreview";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInStep, ExtraItem } from "../types";
import { typeLabel } from "./DocumentStep";
import { SURFACE } from "./fields";
import { OrderFolio } from "./OrderFolio";

type ReviewStepProps = {
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  document: CheckInDocument | null;
  items: ExtraItem[];
  preview: ExtrasPreview;
  goTo: (step: CheckInStep) => void;
};

function yesNo(value: boolean | null | undefined): string {
  return value ? "Yes" : "No";
}

export function ReviewStep({ checkIn, answers, document, items, preview, goTo }: ReviewStepProps) {
  const guests = answers.has_guests ? (answers.guests ?? []).filter((guest) => guest.full_name) : [];
  const vehicles = answers.has_vehicles ? (answers.vehicles ?? []).filter((vehicle) => vehicle.plate) : [];
  const pets = petCount(answers);
  const protection = checkIn.protection.options.find((option) => option.value === answers.protection);

  return (
    <section className={cn(SURFACE, "p-4 sm:p-6")}>
      <h2 className="text-[18px] font-bold tracking-[-0.01em] text-ink sm:text-[20px]">Check and submit</h2>
      <p className="mt-1 text-[13.5px] text-console-label">Make sure everything is right. After you submit, you can only change the items you still have to pay for.</p>

      <dl className="mt-5 divide-y divide-line">
        <Group title="Contact" onEdit={() => goTo("details")}>
          <Row label="Email" value={answers.email} />
          <Row label="Phone" value={answers.phone} />
        </Group>

        {checkIn.form === "full" ? (
          <>
            <Group title="Party" onEdit={() => goTo("details")}>
              <Row label="Guests" value={guests.length ? guests.map((guest) => guest.full_name).join(", ") : "Only me"} />
              <Row label="Cars" value={vehicles.length ? vehicles.map((vehicle) => [vehicle.plate, vehicle.type].filter(Boolean).join(" · ")).join(", ") : "No car"} />
              <Row label="Pets" value={pets ? `${pluralize(pets, "pet", "pets")}: ${(answers.pets ?? []).map((pet) => pet.type).join(", ")}` : "No pets"} />
              <Row label="Early check-in" value={checkIn.purchased.early_check_in ? "Already booked" : yesNo(answers.early_check_in)} />
              <Row label="Late check-out" value={checkIn.purchased.late_check_out ? "Already booked" : yesNo(answers.late_check_out)} />
            </Group>
            <Group title="Agreement" onEdit={() => goTo("agreement")}>
              <Row label="House rules" value="All accepted" />
              <Row label="Signed by" value={answers.signed_name} />
              <Row label="Email a copy" value={yesNo(answers.agreement_copy)} />
            </Group>
            <Group title="Photo ID" onEdit={() => goTo("document")}>
              <Row label={typeLabel(checkIn, answers.document_type)} value={document ? (document.filename ?? "Uploaded") : "Not uploaded"} />
            </Group>
            {checkIn.protection.covered ? (
              <Group title="Damage protection">
                <Row label="Protection" value={checkIn.protection.covered === "waiver" ? "Damage waiver already on your booking" : "Security deposit already on your booking"} />
              </Group>
            ) : protection ? (
              <Group title="Damage protection" onEdit={() => goTo("protection")}>
                <Row label={protection.title} value={formatMoney(protection.amount)} />
              </Group>
            ) : null}
          </>
        ) : null}
      </dl>

      {items.length ? (
        <div className="mt-6 sm:mx-auto sm:max-w-[420px]">
          <p className="mb-4 text-[16px] font-bold text-ink">To pay after you submit</p>
          <OrderFolio items={items} preview={preview} />
        </div>
      ) : null}
    </section>
  );
}

function Group({ title, onEdit, children }: { title: string; onEdit?: () => void; children: React.ReactNode }) {
  return (
    <div className="py-4 first:pt-0">
      <div className="mb-2 flex items-center justify-between">
        <dt className="text-[12px] font-semibold tracking-[0.14em] text-console-label uppercase">{title}</dt>
        {onEdit ? (
          <button type="button" onClick={onEdit} className="cursor-pointer rounded-full px-2.5 py-1 text-[13px] font-semibold text-brand hover:bg-white/60">
            Change
          </button>
        ) : null}
      </div>
      <dd className="flex flex-col gap-1.5">{children}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="grid grid-cols-[minmax(0,130px)_1fr] gap-3 text-[14px] sm:grid-cols-[180px_1fr]">
      <span className="text-console-label">{label}</span>
      <span className="min-w-0 font-medium break-words text-ink">{value || "Not given"}</span>
    </div>
  );
}
