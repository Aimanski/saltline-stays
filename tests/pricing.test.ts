import { describe, expect, it } from "vitest";
import { addMonths, isDate, nightsBetween, stayNights } from "@/lib/dates";
import { nightlyRate, quoteStay } from "@/lib/pricing";
import { PROPERTIES } from "@/lib/properties";
import { nightsFree, stayProblem } from "@/lib/rules";

const home = { nightlyCents: 10000, cleaningCents: 5000 };

describe("dates", () => {
  it("rejects dates that don't exist", () => {
    expect(isDate("2027-02-29")).toBe(false);
    expect(isDate("2028-02-29")).toBe(true);
    expect(isDate("next week")).toBe(false);
  });
  it("counts nights across a daylight saving change", () => expect(nightsBetween("2027-03-13", "2027-03-15")).toBe(2));
  it("leaves out the check-out day", () => expect(stayNights("2027-01-30", "2027-02-01")).toEqual(["2027-01-30", "2027-01-31"]));
  it("moves months across a year", () => expect(addMonths("2026-12", 1)).toBe("2027-01"));
});

describe("pricing", () => {
  it("charges more on weekend nights and in summer", () => {
    expect(nightlyRate(home, "2027-02-03")).toBe(10000); // Wednesday
    expect(nightlyRate(home, "2027-02-05")).toBe(12000); // Friday
    expect(nightlyRate(home, "2027-07-07")).toBe(13000); // summer Wednesday
    expect(nightlyRate(home, "2027-07-09")).toBe(15600); // summer Friday
  });
  it("adds cleaning and tax", () => {
    expect(quoteStay(home, "2027-02-02", "2027-02-04")).toMatchObject({ nights: 2, subtotalCents: 20000, discountCents: 0, taxCents: 3000, totalCents: 28000 });
  });
  it("gives the weekly discount from 7 nights", () => {
    expect(quoteStay(home, "2027-02-01", "2027-02-07").discountCents).toBe(0);
    expect(quoteStay(home, "2027-02-01", "2027-02-08").discountCents).toBe(7400);
  });
  it("always adds up exactly", () => {
    for (const p of PROPERTIES) for (let n = 8; n < 28; n++) {
      const q = quoteStay(p, "2027-06-07", `2027-06-${String(n).padStart(2, "0")}`);
      expect(q.subtotalCents - q.discountCents + q.cleaningCents + q.taxCents).toBe(q.totalCents);
      expect(Number.isInteger(q.totalCents)).toBe(true);
    }
  });
});

describe("stay rules", () => {
  const p = PROPERTIES[0]; // sleeps 6, 2-night minimum
  const now = "2027-01-01";
  it("accepts a normal stay", () => expect(stayProblem(p, "2027-01-01", "2027-01-03", 2, now)).toBeNull());
  it.each([
    ["2026-12-30", "2027-01-03", 2, /past/],
    ["2027-01-05", "2027-01-05", 2, /after/],
    ["2027-01-05", "2027-01-06", 2, /minimum/],
    ["2027-01-05", "2027-03-05", 2, /limited/],
    ["2027-12-30", "2028-01-03", 2, /12 months/],
    ["2027-01-05", "2027-01-08", 7, /sleeps/],
    ["2027-01-05", "2027-01-08", 0, /guest/],
  ])("rejects %s to %s for %i", (a, b, g, why) => expect(stayProblem(p, a, b, g, now)).toMatch(why));
  it("allows checking out on the next guest's arrival day", () => {
    const taken = new Set(["2027-01-10"]);
    expect(nightsFree("2027-01-08", "2027-01-10", taken)).toBe(true);
    expect(nightsFree("2027-01-08", "2027-01-11", taken)).toBe(false);
  });
});
