import { addDays, isDate, nightsBetween, stayNights } from "./dates";
import type { Property } from "./properties";

export const MAX_NIGHTS = 28;
export const HORIZON_DAYS = 365;

/** Returns why a stay is not allowed, or null. Shared by the calendar and the server. */
export function stayProblem(p: Property, checkIn: string, checkOut: string, guests: number, today: string): string | null {
  if (!isDate(checkIn) || !isDate(checkOut)) return "Choose a check-in and check-out date.";
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return "Check-out must be after check-in.";
  if (checkIn < today) return "Check-in can't be in the past.";
  if (checkOut > addDays(today, HORIZON_DAYS)) return "Bookings open 12 months ahead.";
  if (nights < p.minNights) return `This home has a ${p.minNights}-night minimum.`;
  if (nights > MAX_NIGHTS) return `Stays are limited to ${MAX_NIGHTS} nights.`;
  if (!Number.isInteger(guests) || guests < 1) return "Add at least one guest.";
  if (guests > p.guests) return `This home sleeps up to ${p.guests}.`;
  return null;
}

/** True when no night is taken. Checking out on the day another guest arrives is fine. */
export const nightsFree = (checkIn: string, checkOut: string, taken: Set<string>) =>
  stayNights(checkIn, checkOut).every((n) => !taken.has(n));
