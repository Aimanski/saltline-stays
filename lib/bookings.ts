import { today } from "./dates";
import type { Db } from "./db";
import { quoteStay, type Quote } from "./pricing";
import { getProperty } from "./properties";
import { stayProblem } from "./rules";
import { stayNights } from "./dates";

export const HOLD_MINUTES = 15;

export class BookingError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export type Booking = {
  id: string; propertySlug: string; checkIn: string; checkOut: string; guests: number;
  guestName: string | null; guestEmail: string | null;
  status: "held" | "confirmed" | "cancelled" | "expired"; quote: Quote; expiresAt: string | null;
};

const COLUMNS = `id, property_slug as "propertySlug", check_in::text as "checkIn", check_out::text as "checkOut", guests,
  guest_name as "guestName", guest_email as "guestEmail", quote,
  case when status = 'held' and expires_at <= now() then 'expired' else status end as status,
  to_char(expires_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "expiresAt"`;

/** Bookings that block dates right now. Lapsed holds don't. */
const LIVE = `(status = 'confirmed' or (status = 'held' and expires_at > now()))`;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function getBooking(db: Db, id: string): Promise<Booking | null> {
  if (!UUID.test(id)) return null;
  const { rows } = await db.query<Booking>(`select ${COLUMNS} from bookings where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function takenNights(db: Db, slug: string): Promise<string[]> {
  const { rows } = await db.query<{ a: string; b: string }>(
    `select check_in::text as a, check_out::text as b from bookings where property_slug = $1 and ${LIVE} and check_out > $2::date order by check_in`,
    [slug, today()],
  );
  return rows.flatMap((r) => stayNights(r.a, r.b));
}

export async function unavailableHomes(db: Db, checkIn: string, checkOut: string): Promise<Set<string>> {
  const { rows } = await db.query<{ slug: string }>(
    `select distinct property_slug as slug from bookings where ${LIVE} and stay && daterange($1::date, $2::date, '[)')`,
    [checkIn, checkOut],
  );
  return new Set(rows.map((r) => r.slug));
}

/** Reserves the dates for a few minutes while the guest checks out. The price is fixed here, on the server. */
export async function createHold(db: Db, input: { slug: string; checkIn: string; checkOut: string; guests: number }): Promise<Booking> {
  const p = getProperty(input.slug);
  if (!p) throw new BookingError("We couldn't find that home.", 404);
  const problem = stayProblem(p, input.checkIn, input.checkOut, input.guests, today());
  if (problem) throw new BookingError(problem, 422);

  await db.query(`update bookings set status = 'expired' where property_slug = $1 and status = 'held' and expires_at <= now()`, [p.slug]);
  try {
    // The lock queues rival requests for the same home. The constraint is still what refuses the overlap.
    const { rows } = await db.query<Booking>(
      `insert into bookings (property_slug, check_in, check_out, guests, status, quote, expires_at)
       select $1, $2::date, $3::date, $4::int, 'held', $5::jsonb, now() + interval '${HOLD_MINUTES} minutes'
       from (select pg_advisory_xact_lock(hashtext($1))) as one_at_a_time returning ${COLUMNS}`,
      [p.slug, input.checkIn, input.checkOut, input.guests, JSON.stringify(quoteStay(p, input.checkIn, input.checkOut))],
    );
    return rows[0];
  } catch (e) {
    // 23P01 = exclusion_violation: someone else has these dates.
    if ((e as { code?: string }).code === "23P01") throw new BookingError("Someone just took those dates. Please pick others.", 409);
    throw e;
  }
}

/** Demo payment: no card data and no money. Safe to retry, because a confirmed booking stays confirmed. */
export async function payForHold(db: Db, id: string, input: { name: string; email: string; outcome: "approve" | "decline" }): Promise<Booking> {
  const current = await getBooking(db, id);
  if (!current) throw new BookingError("We couldn't find that booking.", 404);
  if (current.status === "confirmed") return current;
  if (current.status !== "held") throw new BookingError("Your hold has ended. Please choose your dates again.", 410);
  if (input.outcome === "decline") throw new BookingError("The demo payment was declined. Your dates are still held, so you can try again.", 402);

  const { rows } = await db.query<Booking>(
    `update bookings set status = 'confirmed', guest_name = $2, guest_email = $3, expires_at = null
     where id = $1 and status = 'held' and expires_at > now() returning ${COLUMNS}`,
    [id, input.name, input.email],
  );
  if (rows[0]) return rows[0];
  const latest = await getBooking(db, id);
  if (latest?.status === "confirmed") return latest;
  throw new BookingError("Your hold has ended. Please choose your dates again.", 410);
}

/** Cancels a hold or an upcoming booking, which frees the dates at once. */
export async function cancelBooking(db: Db, id: string): Promise<Booking> {
  const current = await getBooking(db, id);
  if (!current) throw new BookingError("We couldn't find that booking.", 404);
  if (current.status === "cancelled") return current;
  if (current.status === "confirmed" && current.checkIn <= today()) throw new BookingError("This stay has already started, so it can't be cancelled here.", 409);
  const { rows } = await db.query<Booking>(`update bookings set status = 'cancelled' where id = $1 returning ${COLUMNS}`, [id]);
  return rows[0];
}
