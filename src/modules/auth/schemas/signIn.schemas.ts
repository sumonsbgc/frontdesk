import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().trim().min(1, "Enter your email.").pipe(z.email("Enter a valid email, like name@example.com.")),
});

export const confirmationCodeSchema = z.object({
  confirmationCode: z
    .string()
    .trim()
    .min(1, "Enter your confirmation code.")
    .max(32, "That confirmation code is too long.")
    .regex(/^[A-Za-z0-9-]+$/, "Use only the letters, numbers and dashes from your confirmation."),
});

export const oneTimeCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from the email."),
});

export const identitySchema = z.object({
  lastName: z.string().trim().min(1, "Enter the last name on the booking.").max(255),
  checkIn: z.iso.date("Pick your check-in date."),
});

export type EmailInput = z.infer<typeof emailSchema>;
export type ConfirmationCodeInput = z.infer<typeof confirmationCodeSchema>;
export type IdentityInput = z.infer<typeof identitySchema>;
