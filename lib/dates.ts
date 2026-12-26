/** Dates are plain "YYYY-MM-DD" strings. All arithmetic is in UTC so daylight saving cannot shift a night. */
export const DAY = 86_400_000;
const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && fromMs(ms) === value;
}
export const addDays = (d: string, n: number) => fromMs(toMs(d) + n * DAY);
export const nightsBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);
export const weekday = (d: string) => new Date(toMs(d)).getUTCDay();

/** Every night of a stay. The check-out day is not a night. */
export const stayNights = (checkIn: string, checkOut: string) =>
  Array.from({ length: Math.max(0, nightsBetween(checkIn, checkOut)) }, (_, i) => addDays(checkIn, i));

/** Today's date where the homes are, whatever time zone the server is in. */
export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const formatDate = (d: string, withYear = false) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", ...(withYear && { year: "numeric" }) }).format(new Date(toMs(d)));

export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
};
