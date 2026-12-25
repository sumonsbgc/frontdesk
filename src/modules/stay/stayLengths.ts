import type { DateRangePreset, StayLengthUnit } from "aark-datepicker";

export const MAX_EXTRA_NIGHTS = 30;

type StayLengthGroup = "Nights" | "Weeks" | "Months";

function preset(count: number, unit: StayLengthUnit, group: StayLengthGroup, label?: string): DateRangePreset {
  const name = count === 1 ? unit : `${unit}s`;
  return {
    id: `${count}-${unit}`,
    label: label ?? `+${count} ${name}`,
    kind: "length",
    length: { count, unit },
    group,
  };
}

export const EXTENSION_PRESETS: DateRangePreset[] = [
  ...[1, 2, 3, 4, 5, 6].map((count) => preset(count, "night", "Nights")),
  ...[1, 2, 3, 4].map((count) => preset(count, "week", "Weeks")),
  preset(15, "night", "Months", "Half month"),
  preset(1, "month", "Months"),
];

export function nightsBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}
