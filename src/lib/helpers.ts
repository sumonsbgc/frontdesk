import dayjs from "dayjs";
import type { IAddon } from "@/models/Addon";
import type { LineItem } from "@/models/Cart";

/**
 * Format a number as currency.
 */
export const moneyFormat = (amount: number, currency = "USD"): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format a date string using dayjs.
 */
export const formatDate = (date: string, format = "MMM D, YYYY"): string => {
  if (!date) return "";
  return dayjs(date).format(format);
};

/**
 * Calculate the number of nights between two dates.
 */
export const getNights = (checkIn: string, checkOut: string): number => {
  if (!checkIn || !checkOut) return 0;
  return dayjs(checkOut).diff(dayjs(checkIn), "day");
};

/**
 * Create a LineItem from an addon (used when adding to cart).
 */
export const createLineItemFromAddon = (
  addon: IAddon,
  nights: number,
): LineItem => {
  return {
    normalType: addon.normalType,
    title: addon.title,
    slug: addon.slug,
    hostawaySlug: addon.slug,
    hostawayTitle: addon.title,
    amount: addon.price,
    description: addon.description,
    secondIdentifier: addon.secondIdentifier,
    realizationDates: Array.from({ length: nights }, (_, i) =>
      dayjs().add(i, "day").format("YYYY-MM-DD"),
    ),
  };
};

/**
 * Calculate total pet fee including sanitization + daily fee * nights * pet count.
 */
export const calcPetFee = (
  sanitizationFee: number,
  dailyPetFee: number,
  nights: number,
  petCount: number,
): number => {
  return sanitizationFee + dailyPetFee * nights * petCount;
};
