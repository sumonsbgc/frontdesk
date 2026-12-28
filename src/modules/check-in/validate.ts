import type { ApiCheckIn, CheckInAnswers, CheckInDocument, CheckInStep } from "./types";

export type StepErrors = Record<string, string>;

const EMAIL = /^(?!.*\.\.)[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s().-]{5,24}$/;

function digits(value: string): number {
  return value.replace(/\D/g, "").length;
}

export function contactErrors(answers: CheckInAnswers): StepErrors {
  const errors: StepErrors = {};
  const email = answers.email?.trim() ?? "";
  const phone = answers.phone?.trim() ?? "";

  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";

  if (!phone) errors.phone = "Enter your phone number.";
  else if (!PHONE.test(phone) || digits(phone) < 7 || digits(phone) > 15) errors.phone = "Enter a valid phone number.";

  return errors;
}

export function partyErrors(answers: CheckInAnswers, checkIn: Pick<ApiCheckIn, "requirements">): StepErrors {
  const errors: StepErrors = {};

  if (checkIn.requirements.vehicles_required && answers.has_vehicles == null) errors.has_vehicles = "Tell us whether you are bringing a car.";
  if (answers.has_vehicles) {
    const vehicles = answers.vehicles ?? [];
    if (vehicles.length === 0) errors.vehicles = "Add the vehicle you are bringing.";
    vehicles.forEach((vehicle, index) => {
      const plate = vehicle.plate?.trim() ?? "";
      const type = vehicle.type?.trim() ?? "";
      if (plate.length < 2) errors[`vehicles.${index}.plate`] = "Enter the plate number.";
      else if (plate.length > 20) errors[`vehicles.${index}.plate`] = "Use 20 characters or fewer.";
      if (type && (type.length < 2 || type.length > 20)) errors[`vehicles.${index}.type`] = "Use 2 to 20 characters.";
    });
  }

  if (answers.has_guests == null) errors.has_guests = "Tell us whether other guests are staying with you.";
  if (answers.has_guests) {
    const guests = answers.guests ?? [];
    if (guests.length === 0) errors.guests = "Add each guest who is staying with you.";
    guests.forEach((guest, index) => {
      if ((guest.full_name?.trim() ?? "").length < 2) errors[`guests.${index}.full_name`] = "Enter the guest's full name.";
      const email = guest.email?.trim() ?? "";
      if (email && !EMAIL.test(email)) errors[`guests.${index}.email`] = "Enter a valid email address.";
    });
  }

  return errors;
}

export function detailsErrors(answers: CheckInAnswers, checkIn: ApiCheckIn): StepErrors {
  const errors = contactErrors(answers);
  if (checkIn.form === "short") return errors;

  Object.assign(errors, partyErrors(answers, checkIn));

  if (answers.has_pets == null) errors.has_pets = "Tell us whether you are bringing pets.";
  if (answers.has_pets === false && !answers.no_pets_confirmed) errors.has_pets = "Confirm that you are not bringing pets.";
  if (answers.has_pets) {
    const pets = answers.pets ?? [];
    if (pets.length === 0) errors.pets = "Add each pet you are bringing.";
    if (pets.length > checkIn.requirements.max_pets) errors.pets = `A maximum of ${checkIn.requirements.max_pets} pets is allowed.`;
    pets.forEach((pet, index) => {
      if (!pet.type || !checkIn.pet_types.includes(pet.type)) errors[`pets.${index}.type`] = "Choose a pet type.";
    });
  }

  if (answers.early_check_in == null) errors.early_check_in = "Tell us whether you plan to check in early.";
  if (answers.late_check_out == null) errors.late_check_out = "Tell us whether you plan to check out late.";

  return errors;
}

export function agreementErrors(answers: CheckInAnswers, checkIn: ApiCheckIn, signature: string | null): StepErrors {
  const errors: StepErrors = {};
  const accepted = answers.house_rules ?? {};

  if (checkIn.house_rules.some((rule) => !accepted[rule.key])) errors.house_rules = "Accept every house rule.";
  if (!answers.all_basic_rules) errors.all_basic_rules = "Confirm that you have checked all the basic rules.";
  if (!signature) errors.signature = "Draw your signature.";
  if ((answers.signed_name?.trim() ?? "").length < 2) errors.signed_name = "Type your full name under your signature.";
  if (!answers.all_rule_terms) errors.all_rule_terms = "Agree to the house rules and terms.";
  if (!answers.usage_agreement) errors.usage_agreement = "Agree to the usage agreement.";

  return errors;
}

export function documentErrors(answers: CheckInAnswers, document: CheckInDocument | null): StepErrors {
  if (!answers.document_type) return { document: "Choose the type of ID you are uploading." };
  if (!document || document.review === "rejected") return { document: "Upload a photo of your ID." };
  if (document.reading === "unreadable") return { document: "We could not read your ID. Upload a clearer photo." };
  if (document.detected_type && document.detected_type !== answers.document_type) return { document: "Your ID looks like a different type. Choose that type or upload another photo." };
  return {};
}

export function protectionErrors(answers: CheckInAnswers, checkIn: ApiCheckIn): StepErrors {
  if (checkIn.protection.covered || checkIn.protection.options.length === 0) return {};
  return checkIn.protection.options.some((option) => option.value === answers.protection) ? {} : { protection: "Choose the damage waiver or the security deposit." };
}

export function stepErrors(step: CheckInStep, answers: CheckInAnswers, checkIn: ApiCheckIn, signature: string | null, document: CheckInDocument | null): StepErrors {
  switch (step) {
    case "details":
      return detailsErrors(answers, checkIn);
    case "agreement":
      return agreementErrors(answers, checkIn, signature);
    case "document":
      return documentErrors(answers, document);
    case "protection":
      return protectionErrors(answers, checkIn);
    case "review":
      return {};
  }
}
