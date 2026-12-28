"use client";

import { Fragment, useState } from "react";
import { Dialog } from "radix-ui";
import { CarFront, Plus, TriangleAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { cn, formatClock, formatMoney, pluralize } from "@/lib/utils";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";
import { CHECK_IN_FLOW, type CheckInFlowStep } from "@/modules/catalog/flows";
import type { StepErrors } from "../validate";
import type { ApiCheckIn, CheckInAnswers, CheckInExtras, GuestRow, PetRow, VehicleRow } from "../types";
import { FieldError, Input, StepCard, YesNo } from "./fields";

type Update = (changes: Partial<CheckInAnswers>) => void;

type DetailsStepProps = {
  checkIn: ApiCheckIn;
  answers: CheckInAnswers;
  update: Update;
  errors: StepErrors;
  extras: CheckInExtras;
};

const ORDINALS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

function ordinal(index: number): string {
  return ORDINALS[index] ?? `${index + 1}th`;
}

export function ContactFields({ answers, update, errors, disabled }: { answers: CheckInAnswers; update: Update; errors: StepErrors; disabled?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Email" type="email" autoComplete="email" value={answers.email} onChange={(email) => update({ email })} error={errors.email} maxLength={255} disabled={disabled} />
      <Input label="Phone" type="tel" autoComplete="tel" value={answers.phone} onChange={(phone) => update({ phone })} error={errors.phone} maxLength={30} placeholder="+1 480 555 0100" disabled={disabled} />
    </div>
  );
}

export function VehicleFields({ answers, update, errors, required, max }: { answers: CheckInAnswers; update: Update; errors: StepErrors; required: boolean; max: number }) {
  const vehicles = answers.vehicles ?? [];
  const setVehicles = (next: VehicleRow[]) => update({ vehicles: next });

  return (
    <div className="flex flex-col gap-3">
      <YesNo
        label="Are you bringing your own car?"
        value={answers.has_vehicles}
        onChange={(has) => update({ has_vehicles: has, vehicles: has ? (vehicles.length ? vehicles : [{ plate: null, type: null }]) : [] })}
        error={errors.has_vehicles}
        hint={required ? "Every car parked at this property must be registered." : undefined}
      />
      <p className="flex items-start gap-2 rounded-2xl neu-well px-4 py-3 text-[13.5px] leading-snug text-warn">
        <TriangleAlert className="mt-px size-4 shrink-0" aria-hidden />
        Unregistered cars will be towed at the owner&apos;s expense.
      </p>
      {answers.has_vehicles ? (
        <div className="flex flex-col gap-3">
          {vehicles.map((vehicle, index) => (
            <div key={index} className="rounded-2xl neu-well p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                  <CarFront className="size-4 text-console-label" aria-hidden />
                  {ordinal(index)} vehicle
                </span>
                {index > 0 ? (
                  <RemoveRow label={`Remove the ${ordinal(index)} vehicle`} onClick={() => setVehicles(vehicles.filter((_, at) => at !== index))} />
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Plate number" value={vehicle.plate} maxLength={20} error={errors[`vehicles.${index}.plate`]} onChange={(plate) => setVehicles(vehicles.map((row, at) => (at === index ? { ...row, plate } : row)))} />
                <Input label="Vehicle type (optional)" placeholder="Sedan, SUV, truck" value={vehicle.type} maxLength={20} error={errors[`vehicles.${index}.type`]} onChange={(type) => setVehicles(vehicles.map((row, at) => (at === index ? { ...row, type } : row)))} />
              </div>
            </div>
          ))}
          <FieldError message={errors.vehicles} />
          {vehicles.length < max ? <AddRow onClick={() => setVehicles([...vehicles, { plate: null, type: null }])}>Add another vehicle</AddRow> : null}
        </div>
      ) : null}
    </div>
  );
}

export function GuestFields({ answers, update, errors, max }: { answers: CheckInAnswers; update: Update; errors: StepErrors; max: number }) {
  const guests = answers.guests ?? [];
  const setGuests = (next: GuestRow[]) => update({ guests: next });

  return (
    <div className="flex flex-col gap-3">
      <YesNo
        label="Is anyone staying with you?"
        hint="List every adult and child who will stay. Only registered guests may stay overnight."
        value={answers.has_guests}
        onChange={(has) => update({ has_guests: has, guests: has ? (guests.length ? guests : [{ full_name: null, email: null }]) : [] })}
        error={errors.has_guests}
      />
      {answers.has_guests ? (
        <div className="flex flex-col gap-3">
          {guests.map((guest, index) => (
            <div key={index} className="rounded-2xl neu-well p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[14px] font-semibold text-ink">{ordinal(index)} guest</span>
                {index > 0 ? <RemoveRow label={`Remove the ${ordinal(index)} guest`} onClick={() => setGuests(guests.filter((_, at) => at !== index))} /> : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Full name" autoComplete="off" value={guest.full_name} maxLength={120} error={errors[`guests.${index}.full_name`]} onChange={(full_name) => setGuests(guests.map((row, at) => (at === index ? { ...row, full_name } : row)))} />
                <Input label="Email (optional)" type="email" autoComplete="off" value={guest.email} maxLength={255} error={errors[`guests.${index}.email`]} onChange={(email) => setGuests(guests.map((row, at) => (at === index ? { ...row, email } : row)))} />
              </div>
            </div>
          ))}
          <FieldError message={errors.guests} />
          {guests.length < max ? <AddRow onClick={() => setGuests([...guests, { full_name: null, email: null }])}>Add another guest</AddRow> : null}
        </div>
      ) : null}
    </div>
  );
}

function PetFields({ checkIn, answers, update, errors, extras }: DetailsStepProps) {
  const [confirming, setConfirming] = useState(false);
  const pets = answers.pets ?? [];
  const max = checkIn.requirements.max_pets;
  const setPets = (next: PetRow[]) => update({ pets: next });
  const perNight = extras.pets?.daily.price ?? 0;
  const once = extras.pets?.once ?? [];
  const count = pets.filter((pet) => pet.type).length;

  return (
    <div className="flex flex-col gap-3">
      <YesNo
        label="Are you bringing pets?"
        hint={`Up to ${max} pets with a combined weight of ${checkIn.requirements.pet_weight_limit_lbs} lb. Cats and pit bulls are not allowed.`}
        value={answers.has_pets}
        onChange={(has) => {
          if (has) update({ has_pets: true, no_pets_confirmed: false, pets: pets.length ? pets : [{ type: null }] });
          else setConfirming(true);
        }}
        error={errors.has_pets}
      />

      {answers.has_pets ? (
        <div className="flex flex-col gap-3">
          {pets.map((pet, index) => (
            <div key={index} className="flex items-end gap-3 rounded-2xl neu-well p-4">
              <label className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-ink">{ordinal(index)} pet</span>
                <select
                  value={pet.type ?? ""}
                  onChange={(event) => setPets(pets.map((row, at) => (at === index ? { type: event.target.value || null } : row)))}
                  aria-invalid={errors[`pets.${index}.type`] ? true : undefined}
                  className="h-12 w-full cursor-pointer rounded-2xl neu-well px-4 text-base text-ink outline-none focus:ring-2 focus:ring-brand/40 aria-invalid:ring-2 aria-invalid:ring-brand"
                >
                  <option value="">Choose a pet type</option>
                  {checkIn.pet_types.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <FieldError message={errors[`pets.${index}.type`]} />
              </label>
              {index > 0 ? <RemoveRow label={`Remove the ${ordinal(index)} pet`} onClick={() => setPets(pets.filter((_, at) => at !== index))} /> : null}
            </div>
          ))}
          <FieldError message={errors.pets} />
          {pets.length < max ? (
            <AddRow onClick={() => setPets([...pets, { type: null }])} disabled={pets.some((pet) => !pet.type)}>
              Add another pet
            </AddRow>
          ) : null}
          {extras.pets && !checkIn.purchased.pets && count > 0 ? (
            <p className="text-[13.5px] text-console-label">
              Pet fee: {formatMoney(perNight)} per pet per night
              {once.map((fee) => ` + ${fee.name.toLowerCase()} ${formatMoney(fee.price)}${fee.perPet ? " per pet" : ""}`).join("")}. It is added to your order after check-in.
            </p>
          ) : null}
          {checkIn.purchased.pets ? <p className="text-[13.5px] font-medium text-done">Your pet fee is already paid.</p> : null}
        </div>
      ) : null}

      <Dialog.Root open={confirming} onOpenChange={setConfirming}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 animate-rise rounded-[28px] key-surface p-6 shadow-2xl focus-visible:outline-none">
            <Dialog.Title className="text-xl font-bold text-ink">No pets on this stay?</Dialog.Title>
            <Dialog.Description className="mt-2 text-[14.5px] leading-relaxed text-console-label">
              Register every pet and pay the pet fee. Unregistered pets can lead to an early check-out without a refund.
            </Dialog.Description>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <Button variant="secondary">Go back</Button>
              </Dialog.Close>
              <Button
                onClick={() => {
                  update({ has_pets: false, no_pets_confirmed: true, pets: [] });
                  setConfirming(false);
                }}
              >
                I&apos;m not bringing pets
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

type TimeChoiceProps = {
  label: string;
  value: boolean | null | undefined;
  onChange: (value: boolean) => void;
  error?: string;
  price: number | null;
  offer: string | null;
  taken: string | null;
  purchased: boolean;
  purchasedText: string;
};

function SettledChoice({ label, tone, children }: { label: string; tone: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[15px] font-semibold text-ink">{label}</span>
      <span className={cn("text-[13.5px] font-medium", tone)}>{children}</span>
    </div>
  );
}

function timeHint(price: number | null, offer: string | null): string {
  if (!price) return "Subject to availability. Our team will confirm.";
  const cost = `${formatMoney(price)}, added to your order after check-in.`;
  return offer ? `${offer}. ${cost}` : cost;
}

function TimeChoice({ label, value, onChange, error, price, offer, taken, purchased, purchasedText }: TimeChoiceProps) {
  if (purchased) {
    return (
      <SettledChoice label={label} tone="text-done">
        {purchasedText}
      </SettledChoice>
    );
  }

  if (taken) {
    return (
      <SettledChoice label={label} tone="text-console-label">
        {taken}{" "}
        <a href={`tel:${SUPPORT_PHONE}`} className="font-semibold text-brand underline-offset-4 hover:underline">
          Call us
        </a>{" "}
        and we will try to help.
      </SettledChoice>
    );
  }

  return (
    <YesNo
      label={label}
      value={value}
      onChange={onChange}
      error={error}
      hint={timeHint(price, offer)}
    />
  );
}

function ExtraField({ step, ...props }: DetailsStepProps & { step: Exclude<CheckInFlowStep, "protection"> }) {
  const { checkIn, answers, update, errors, extras } = props;

  if (step === "pets" && checkIn.requirements.pets_allowed === false) {
    return (
      <SettledChoice label="Pets" tone="text-console-label">
        Pets are not allowed in this unit.
      </SettledChoice>
    );
  }
  if (step === "pets") return <PetFields {...props} />;

  return step === "early_check_in" ? (
    <TimeChoice
      label="Do you plan to check in early?"
      value={answers.early_check_in}
      onChange={(early_check_in) => update({ early_check_in })}
      error={errors.early_check_in}
      price={extras.earlyCheckIn?.price ?? null}
      offer={extras.times.early_check_in ? `Arrive from ${formatClock(extras.times.early_check_in)}` : null}
      taken={extras.taken.early_check_in ? "Early check-in is not free that day." : null}
      purchased={checkIn.purchased.early_check_in}
      purchasedText="Early check-in is already on your booking."
    />
  ) : (
    <TimeChoice
      label="Do you plan to check out late?"
      value={answers.late_check_out}
      onChange={(late_check_out) => update({ late_check_out })}
      error={errors.late_check_out}
      price={extras.lateCheckOut?.price ?? null}
      offer={extras.times.late_check_out ? `Stay until ${formatClock(extras.times.late_check_out)}` : null}
      taken={extras.taken.late_check_out ? "Late check-out is not free that day." : null}
      purchased={checkIn.purchased.late_check_out}
      purchasedText="Late check-out is already on your booking."
    />
  );
}

export function DetailsStep(props: DetailsStepProps) {
  const { checkIn, answers, update, errors } = props;

  if (checkIn.form === "short") {
    return (
      <StepCard title="Confirm your contact details" description="We use these to reach you about your stay and to send your door code.">
        <ContactFields answers={answers} update={update} errors={errors} />
      </StepCard>
    );
  }

  const shown = CHECK_IN_FLOW.filter((step) => step !== "protection").filter((step) => step === "pets" || checkIn.purchased[step] || props.extras.taken[step] || !props.extras.past[step]);

  return (
    <div className="flex flex-col gap-5">
      <StepCard title="Your contact details" description={`Checking in as ${checkIn.guest_name}. We use these to reach you about your stay.`}>
        <ContactFields answers={answers} update={update} errors={errors} />
      </StepCard>

      <StepCard title="Who is coming">
        <VehicleFields answers={answers} update={update} errors={errors} required={checkIn.requirements.vehicles_required} max={checkIn.requirements.max_vehicles} />
        <Divider />
        <GuestFields answers={answers} update={update} errors={errors} max={checkIn.requirements.max_guests} />
      </StepCard>

      <StepCard title="Arrival, departure and pets">
        {shown.map((step, at) => (
          <Fragment key={step}>
            {at > 0 ? <Divider /> : null}
            <ExtraField step={step} {...props} />
          </Fragment>
        ))}
      </StepCard>
    </div>
  );
}

function Divider() {
  return <hr className="border-line" />;
}

function AddRow({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-semibold text-brand hover:bg-white/60 disabled:cursor-default disabled:text-mist disabled:hover:bg-transparent"
    >
      <Plus className="size-4" aria-hidden />
      {children}
    </button>
  );
}

function RemoveRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cn("flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-console-label hover:bg-white/60 hover:text-brand")}>
      <Trash2 className="size-4" aria-hidden />
    </button>
  );
}

export function guestSummary(answers: CheckInAnswers): string {
  const guests = answers.has_guests ? (answers.guests ?? []).filter((guest) => guest.full_name).length : 0;
  return guests ? pluralize(guests, "guest", "guests") : "No other guests";
}
