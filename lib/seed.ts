import { addDays, today } from "./dates";
import type { Db } from "./db";
import { quoteStay } from "./pricing";
import { PROPERTIES } from "./properties";

/** Adds sample bookings to an empty database so the calendars look lived in. */
export async function seed(db: Db) {
  const { rows } = await db.query("select 1 from bookings limit 1");
  if (rows.length) return;
  const start = today();
  for (const [i, p] of PROPERTIES.entries()) {
    for (let k = 0; k < 6; k++) {
      const checkIn = addDays(start, 4 + i * 2 + k * (11 + (i % 4)));
      const checkOut = addDays(checkIn, p.minNights + ((i + k) % 4));
      await db.query(
        `insert into bookings (property_slug, check_in, check_out, guests, guest_name, guest_email, status, quote)
         values ($1, $2, $3, 2, 'Sample guest', 'guest@example.com', 'confirmed', $4) on conflict do nothing`,
        [p.slug, checkIn, checkOut, JSON.stringify(quoteStay(p, checkIn, checkOut))],
      );
    }
  }
}
