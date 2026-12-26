"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { addDays, addMonths, formatDate, weekday } from "@/lib/dates";
import { money, quoteStay } from "@/lib/pricing";
import type { Property } from "@/lib/properties";
import { HORIZON_DAYS, nightsFree, stayProblem } from "@/lib/rules";
import { postJson } from "@/lib/client";
import { PriceLines } from "./PriceLines";

const monthName = (m: string) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));

function monthDays(month: string) {
  const days: string[] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  return days;
}

export function BookingPanel({ property: p, taken, today, initial }: {
  property: Property; taken: string[]; today: string; initial: { checkIn: string; checkOut: string; guests: number };
}) {
  const router = useRouter();
  const takenSet = useMemo(() => new Set(taken), [taken]);
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const [guests, setGuests] = useState(initial.guests);
  const [month, setMonth] = useState((initial.checkIn || today).slice(0, 7));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const last = addDays(today, HORIZON_DAYS);
  const choosingOut = Boolean(checkIn && !checkOut);
  const ready = Boolean(checkIn && checkOut);
  const problem = ready
    ? stayProblem(p, checkIn, checkOut, guests, today) ?? (nightsFree(checkIn, checkOut, takenSet) ? null : "Those dates include a booked night.")
    : null;

  const canPick = (d: string) => {
    if (d < today || d > last) return false;
    if (choosingOut && d > checkIn) return nightsFree(checkIn, d, takenSet);
    return !takenSet.has(d);
  };
  const pick = (d: string) => {
    setError("");
    if (choosingOut && d > checkIn) return setCheckOut(d);
    setCheckIn(d);
    setCheckOut("");
  };

  async function reserve() {
    setBusy(true);
    setError("");
    const result = await postJson<{ id: string }>("/api/holds", { slug: p.slug, checkIn, checkOut, guests });
    if (result.ok) return router.push(`/bookings/${result.data.id}`);
    setError(result.error);
    setBusy(false);
    if (result.status === 409) { setCheckIn(""); setCheckOut(""); router.refresh(); }
  }

  return (
    <div className="booking">
      <section aria-labelledby="cal-title">
        <h2 id="cal-title">{!checkIn ? "Choose your check-in day" : choosingOut ? "Now choose check-out" : `${formatDate(checkIn)} to ${formatDate(checkOut)}`}</h2>
        <p className="soft">{p.minNights > 1 ? `${p.minNights}-night minimum. ` : ""}Crossed-out nights are booked.</p>
        <div className="calnav">
          <button type="button" className="ghost" onClick={() => setMonth(addMonths(month, -1))} disabled={month <= today.slice(0, 7)}>Earlier</button>
          {ready || checkIn ? <button type="button" className="ghost" onClick={() => { setCheckIn(""); setCheckOut(""); setError(""); }}>Clear dates</button> : null}
          <button type="button" className="ghost" onClick={() => setMonth(addMonths(month, 1))} disabled={addMonths(month, 1) >= last.slice(0, 7)}>Later</button>
        </div>
        <div className="months">
          {[month, addMonths(month, 1)].map((m) => (
            <div key={m} className="month">
              <h3>{monthName(m)}</h3>
              <div className="days">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
                {monthDays(m).map((d, i) => {
                  const end = d === checkIn || d === checkOut;
                  const inside = ready && d > checkIn && d < checkOut;
                  const open = canPick(d);
                  const booked = takenSet.has(d);
                  return (
                    <button key={d} type="button" disabled={!open} onClick={() => pick(d)} aria-pressed={end || inside}
                      aria-label={`${formatDate(d, true)}${booked ? ", booked" : ""}${d === checkIn ? ", check-in" : d === checkOut ? ", check-out" : ""}`}
                      className={`day${end ? " end" : ""}${inside ? " in" : ""}${booked && !end ? " booked" : ""}`}
                      style={i === 0 ? { gridColumnStart: weekday(d) + 1 } : undefined}>{Number(d.slice(8))}</button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="ticket" aria-label="Your stay">
        <p className="big">{money(p.nightlyCents)} <small>a night, before weekend and summer rates</small></p>
        <dl className="dates">
          <div><dt>Check-in</dt><dd>{checkIn ? formatDate(checkIn) : "Choose a day"}</dd></div>
          <div><dt>Check-out</dt><dd>{checkOut ? formatDate(checkOut) : "Choose a day"}</dd></div>
        </dl>
        <label htmlFor="guests">Guests</label>
        <select id="guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
          {Array.from({ length: p.guests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </select>
        {ready && !problem ? <PriceLines quote={quoteStay(p, checkIn, checkOut)} /> : null}
        <div aria-live="polite">{problem || error ? <p className="error">{problem || error}</p> : null}</div>
        <button type="button" className="primary" onClick={reserve} disabled={!ready || Boolean(problem) || busy}>{busy ? "Holding your dates" : "Reserve"}</button>
        <p className="soft">We hold your dates for 15 minutes while you check out.</p>
      </aside>
    </div>
  );
}
