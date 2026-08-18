import { z } from "zod";

export const vehicleSchema = z.object({
  vehicle_number: z
    .string()
    .trim()
    .min(2, "Plate number must be at least 2 characters")
    .max(20, "Plate number is too long"),
  vehicle_type: z.string().trim().max(40).optional().default(""),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;
