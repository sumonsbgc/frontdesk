"use client";

import { formatMoney, pluralize } from "@/lib/utils";
import { extraItems, itemsTotal, petCount } from "../extras";
import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInExtras, CheckInStep } from "../types";
import { typeLabel } from "./DocumentStep";

type ReviewStepProps = {
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  document: CheckInDocument | null;
  extras: CheckInExtras;
  goTo: (step: CheckInStep) => void;
};

function yesNo(value: boolean | null | undefined): string {
  return value ? "Yes" : "No";
}

export function ReviewStep({ checkIn, answers, document, extras, goTo }: ReviewStepProps) {
  const guests = answers.has_guests ? (answers.guests ?? []).filter((guest) => guest.full_name) : [];
  const vehicles = answers.has_vehicles ? (answers.vehicles ?? []).filter((vehicle) => vehicle.plate) : [];
  const pets = petCount(answers);
  const items = checkIn.form === "full" ? extraItems(answers, extras, checkIn) : [];
  const protection = checkIn.protection.options.find((option) => option.value === answers.protection);

  return (
    <section className="rounded-[28px] neu-card p-5 sm:p-7">
      <h2 className="text-[19px] font-bold tracking-[-0.01em] text-ink sm:text-[22px]">Check and submit</h2>
      <p className="mt-1 text-[14px] text-console-label">Make sure everything is right. You can change your contact details, cars and guests later.</p>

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
        <div className="mt-5 rounded-2xl neu-well px-4 py-3.5 text-[14px] leading-snug text-ink">
          <p className="font-semibold">To pay after you submit</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {items.map((item) => (
              <li key={item.line.itemId} className="flex justify-between gap-3">
                <span className="min-w-0 text-console-label">{item.name}</span>
                <span className="font-medium tabular-nums">{formatMoney(item.amount)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 font-semibold">
            <span>Total before taxes</span>
            <span className="tabular-nums">{formatMoney(itemsTotal(items))}</span>
          </p>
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
