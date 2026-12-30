const UNKNOWN_PROBLEM = "The card form could not be opened. Please try again.";

export class CardFormError extends Error {}

export const cardFormMessage = (error: unknown): string =>
  error instanceof CardFormError ? error.message : UNKNOWN_PROBLEM;
