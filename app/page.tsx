import Link from "next/link";
import { HomePicture } from "@/components/HomePicture";
import { DayNight } from "@/components/DayNight";
import { Results, type Card } from "@/components/Results";
import { SunsetHero } from "@/components/SunsetHero";
import { unavailableHomes } from "@/lib/bookings";
import { addDays, formatDate, isDate, nightsBetween, today } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { photosFor } from "@/lib/photos";
import { money, quoteStay } from "@/lib/pricing";
import { PROPERTIES } from "@/lib/properties";
import { HORIZON_DAYS, stayProblem } from "@/lib/rules";

export const dynamic = "force-dynamic";
type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Home({ searchParams }: { searchParams: Promise<Search> }) {
  const q = await searchParams;
  const now = today();
  const checkIn = one(q.checkIn), checkOut = one(q.checkOut);
  const guests = Math.min(10, Math.max(1, Math.trunc(Number(one(q.guests))) || 1));
  const max = Math.max(0, Number(one(q.max)) || 0);
  const pets = one(q.pets) === "1";

  const gave = Boolean(checkIn || checkOut);
  const dated = isDate(checkIn) && isDate(checkOut) && checkOut > checkIn && checkIn >= now;
  const dateError = gave && !dated ? "Those dates don't work. Choose a check-in from today on, and a later check-out." : "";
  const busy = dated ? await unavailableHomes(await getDb(), checkIn, checkOut) : new Set<string>();

  const homes = PROPERTIES.filter((p) =>
    p.guests >= guests && (!pets || p.pets) && (!max || p.nightlyCents <= max * 100) &&
    (!dated || (!busy.has(p.slug) && !stayProblem(p, checkIn, checkOut, guests, now))));

  const cards: Card[] = homes.map((p) => {
    const params = new URLSearchParams({ guests: String(guests), ...(dated && { checkIn, checkOut }) });
    const total = dated ? money(quoteStay(p, checkIn, checkOut).totalCents) : "";
    return {
      slug: p.slug, name: p.name, town: p.town, lat: p.lat, lng: p.lng, href: `/stays/${p.slug}?${params}`,
      label: total || money(p.nightlyCents), price: total || money(p.nightlyCents), priceNote: dated ? "total with tax" : "a night",
      facts: `Sleeps ${p.guests}, ${p.bedrooms} ${p.bedrooms === 1 ? "bedroom" : "bedrooms"}${p.pets ? ", dogs welcome" : ""}`,
      art: <HomePicture home={p} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 400px" />,
    };
  });
  const nights = dated ? nightsBetween(checkIn, checkOut) : 0;

  return (
    <>
      <SunsetHero photo={photosFor("opening")[0]}>
        <div className="herotext"><h1>Stay where the road meets the Pacific</h1><p>Eight homes along the Oregon coast, booked directly with no service fee.</p></div>
        <form action="/#homes" id="search" className="search" aria-label="Search homes">
          <div><label htmlFor="checkIn">Check-in</label><input id="checkIn" name="checkIn" type="date" min={now} max={addDays(now, HORIZON_DAYS)} defaultValue={checkIn} /></div>
          <div><label htmlFor="checkOut">Check-out</label><input id="checkOut" name="checkOut" type="date" min={addDays(now, 1)} max={addDays(now, HORIZON_DAYS)} defaultValue={checkOut} /></div>
          <div><label htmlFor="guests">Guests</label><select id="guests" name="guests" defaultValue={guests}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></div>
          <div><label htmlFor="max">Nightly price</label><select id="max" name="max" defaultValue={max || ""}><option value="">Any</option>{[200, 300, 400].map((m) => <option key={m} value={m}>Up to ${m}</option>)}</select></div>
          <label className="check"><input type="checkbox" name="pets" value="1" defaultChecked={pets} /> Bringing a dog</label>
          <button className="primary">Search</button>
        </form>
      </SunsetHero>

      <ul className="trust">
        <li><strong>No service fee</strong> You book directly</li>
        <li><strong>Full price first</strong> Cleaning and tax included</li>
        <li><strong>15-minute hold</strong> Your dates stay yours at checkout</li>
        <li><strong>Free to cancel</strong> Any time before check-in day</li>
      </ul>

      <section id="homes" className="band">
        <div className="head"><h2>{dated ? `${homes.length} ${homes.length === 1 ? "home" : "homes"} free, ${formatDate(checkIn)} to ${formatDate(checkOut)}` : `${homes.length} ${homes.length === 1 ? "home" : "homes"} from Astoria to Bandon`}</h2>
          {dated && <p className="soft">{nights} {nights === 1 ? "night" : "nights"}. Homes with a longer minimum stay are left out.</p>}</div>
        {dateError && <p className="error">{dateError}</p>}
        {cards.length ? <Results cards={cards} /> : <div className="empty"><h3>Nothing is free for that search</h3><p>Try other dates, fewer guests or a higher price.</p><a className="primary" href="/#homes">Show all homes</a></div>}
      </section>

      <section className="compare band">
        <div><h2>Same cottage, noon and night</h2><p>Drag across the illustration to see Yaquina Keeper&apos;s Cottage after dark, when the light comes on.</p><Link className="primary" href="/stays/yaquina-keepers">See this home</Link></div>
        <DayNight house="keeper" name="Yaquina Keeper's Cottage" />
      </section>

      <section id="coast" className="coast band">
        <h2>One road, eight reasons to stop</h2>
        <p>Follow Highway 101 south, with short detours to Netarts and Pacific City. This is the order you&apos;ll meet them.</p>
        <ol>{PROPERTIES.map((p) => <li key={p.slug}><h3>{p.town}</h3><p>{p.nearby}</p><Link href={`/stays/${p.slug}`}>Stay at {p.name}</Link></li>)}</ol>
      </section>

      <section id="how" className="how band">
        <h2>How booking works</h2>
        <ol><li><h3>Pick your dates</h3><p>The calendar shows what is really free, and the full price appears before you commit.</p></li><li><h3>We hold them for you</h3><p>Nobody else can take your dates for 15 minutes while you check out.</p></li><li><h3>Confirm or change your mind</h3><p>Cancel any time before check-in and the dates open up again at once.</p></li></ol>
      </section>
    </>
  );
}
