import { z } from "zod";

export const MAINTENANCE_CATEGORIES = [
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "hvac", label: "HVAC / Climate" },
  { value: "appliance", label: "Appliance" },
  { value: "wifi", label: "Wi-Fi / TV" },
  { value: "lock", label: "Lock / Key" },
  { value: "cleaning", label: "Cleaning" },
  { value: "other", label: "Other" },
] as const;

export const maintenanceSchema = z.object({
  category: z.string().min(1, "Please pick a category"),
  description: z
    .string()
    .trim()
    .min(10, "Describe the issue in at least 10 characters")
    .max(2000, "Description is too long"),
});

export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
