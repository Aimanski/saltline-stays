# Saltline Stays

A direct booking website for vacation rentals on the Oregon coast. Guests search by date, compare homes on a map, see the full price, hold their dates and check out in demo mode.

The homes, prices and bookings are made up, and the photos show other places. No payments are taken and no emails are sent.

## Run it

You need Node 22 or newer. There is no database to install.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first visit creates a local database in `.data/` with sample bookings. Stop the server and delete that folder to start over.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the pricing, rules and booking tests |
| `npm run typecheck` | Checks types |
| `npm run build` then `npm start` | Builds and serves the production version |

## Add photos

1. Put JPG, PNG, WebP or AVIF files in `photos/<home>/`, such as `photos/pilot-house/`. The top of the home page uses `photos/opening/`.
2. Name them in the order you want, with a caption if you like: `1 front.jpg`, `2 kitchen.jpg`. The first is the cover.
3. Run `npm run photos`. Rebuild if you're running the production version.

To credit a photographer, add the file to `photos/credits.json`. The current photos are from Unsplash, used under its license. The house number in the Cranberry Farmhouse photo was painted out.

The script makes smaller copies without camera or location data. Homes without photos keep their illustration. The originals stay out of git.

## How it works

**Double bookings are blocked by the database.** Checking availability and then saving leaves a gap where two guests can both succeed. Instead, a Postgres exclusion constraint refuses any two live bookings for one home with overlapping dates. Tests send 20 simultaneous requests, over parallel connections when run against a real server, and expect exactly one to succeed.

**Dates are held during checkout.** Reserving creates a 15-minute hold. Lapsed holds stop blocking dates immediately, with no background job.

**Prices are set on the server.** The browser shows a quote, but the server recalculates it and saves it with the hold. Money is stored as whole cents so the lines always add up.

**Scrolling sets the sun.** The opening photo moves closer and darkens into night as you scroll, using one CSS variable instead of a large video. It stays still for people who prefer reduced motion.

**Dates are dates, not timestamps.** Nights are plain calendar days, so daylight saving can't shift a stay. A guest can check out on the day another arrives.

## Built with

Next.js, React, TypeScript, Postgres (PGlite locally), Zod, Leaflet with OpenStreetMap, and Vitest. The illustrations are SVG drawn in code.

| Path | Contents |
| --- | --- |
| `lib/bookings.ts` | Holds, demo payment and cancellation |
| `lib/pricing.ts`, `lib/rules.ts` | Prices and stay rules, shared by browser and server |
| `lib/db.ts` | Schema and database connection |
| `components/`, `app/` | Interface, pages and API routes |

## Deploying

The site needs a Node host and a Postgres database that allows the `btree_gist` extension. For Vercel with Neon:

1. Push this project to a GitHub repository.
2. In Vercel, import the repository. Leave the build settings as they are.
3. In the project's Storage tab, add a Neon Postgres database and connect it to the project. Check that a `DATABASE_URL` variable appears in the project's settings.
4. Redeploy, open the site and make a test booking.

The first visit creates the table and sample bookings. Several servers can start at once safely. Keep `DATABASE_URL` out of git.

## Testing against a real server

`npm test` uses an embedded database. To run the booking tests over real parallel connections, set `TEST_DATABASE_URL` to an empty, throwaway Postgres database first. **The tests wipe its bookings table**, so never point it at the live site.

## Known limits

- Payment is simulated. A real version would confirm bookings from a payment provider's webhook.
- There are no guest accounts. Anyone with a booking's private link can view or cancel it.
- There is no rate limiting, so a script could hold many dates.
