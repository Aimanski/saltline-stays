import { stayNights, weekday } from "./dates";
import type { Property } from "./properties";

const WEEKEND = 1.2;
const SUMMER = 1.3;
const WEEKLY_DISCOUNT = 0.1;
export const TAX_RATE = 0.12;

export type Quote = {
  nights: number; nightlyCents: number; subtotalCents: number; discountCents: number;
  cleaningCents: number; taxCents: number; totalCents: number;
};

/** The rate for one night, in cents. Friday and Saturday nights and summer cost more. */
export function nightlyRate(p: Pick<Property, "nightlyCents">, date: string) {
  const day = weekday(date);
  const monthDay = date.slice(5);
  let rate = p.nightlyCents;
  if (day === 5 || day === 6) rate *= WEEKEND;
  if (monthDay >= "06-15" && monthDay <= "09-15") rate *= SUMMER;
  return Math.round(rate / 100) * 100;
}

/** Money is always integer cents, so the lines add up exactly to the total. */
export function quoteStay(p: Pick<Property, "nightlyCents" | "cleaningCents">, checkIn: string, checkOut: string): Quote {
  const rates = stayNights(checkIn, checkOut).map((d) => nightlyRate(p, d));
  const subtotalCents = rates.reduce((a, b) => a + b, 0);
  const discountCents = rates.length >= 7 ? Math.round(subtotalCents * WEEKLY_DISCOUNT) : 0;
  const taxable = subtotalCents - discountCents + p.cleaningCents;
  const taxCents = Math.round(taxable * TAX_RATE);
  return {
    nights: rates.length,
    nightlyCents: rates.length ? Math.round(subtotalCents / rates.length) : 0,
    subtotalCents, discountCents, cleaningCents: p.cleaningCents, taxCents, totalCents: taxable + taxCents,
  };
}

export const money = (cents: number, exact = false) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: exact ? 2 : 0, maximumFractionDigits: exact ? 2 : 0 }).format(cents / 100);
