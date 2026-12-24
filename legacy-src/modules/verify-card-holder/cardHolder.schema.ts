import { z } from "zod";

export const cardHolderSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(10, "Phone must be at least 10 digits")
    .max(15, "Phone is too long")
    .regex(/^[\d+\-\s()]+$/, "Only digits and + - ( ) allowed"),
});

export type CardHolderInput = z.infer<typeof cardHolderSchema>;
