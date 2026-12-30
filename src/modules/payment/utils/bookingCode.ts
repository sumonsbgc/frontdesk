const BOOKING_CODE = /^[A-Za-z0-9-]{1,32}$/;

export function bookingCode(value: string | string[] | undefined): string | null {
  return typeof value === "string" && BOOKING_CODE.test(value) ? value : null;
}
