import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { HomePicture } from "@/components/HomePicture";
import { BookingPanel } from "@/components/BookingPanel";
import { StayMap } from "@/components/StayMap";
import { takenNights } from "@/lib/bookings";
import { today } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { photosFor } from "@/lib/photos";
import { getProperty } from "@/lib/properties";
import { nightsFree, stayProblem } from "@/lib/rules";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProperty((await params).slug);
  return p ? { title: `${p.name}, ${p.town}`, description: p.summary } : {};
}

export default async function Stay({ params, searchParams }: Props) {
  const p = getProperty((await params).slug);
  if (!p) notFound();
  const q = await searchParams;
  const taken = await takenNights(await getDb(), p.slug);
  const photos = photosFor(p.slug);
  const credits = photos.filter((c, i) => c.by && photos.findIndex((o) => o.by === c.by) === i);
  const now = today();
  const guests = Math.min(p.guests, Math.max(1, Math.trunc(Number(q.guests)) || 1));
  const [a, b] = [String(q.checkIn ?? ""), String(q.checkOut ?? "")];
  const usable = !stayProblem(p, a, b, guests, now) && nightsFree(a, b, new Set(taken));

  return (
    <>
      <div className={photos.length ? "banner tall" : "banner"}><HomePicture home={p} sizes="100vw" wide described /></div>
      {credits.length > 0 && <p className="credit">{credits.length > 1 ? "Photos" : "Photo"} by {credits.map((c, i) => <span key={c.by}>{i > 0 && ", "}<a href={c.url}>{c.by}</a></span>)} on Unsplash. This home is made up, so {photos.length > 1 ? "the photos show other places" : "the photo shows another place"}.</p>}
      <div className="band">
        <Link href="/#homes" className="back">All homes</Link>
        <div className="intro">
          <div><h1>{p.name}</h1><p className="lead">{p.summary}</p><p>{p.description}</p></div>
          <div><h2>{p.town}, Oregon</h2><p>Sleeps {p.guests}. {p.bedrooms} {p.bedrooms === 1 ? "bedroom" : "bedrooms"}, {p.beds} {p.beds === 1 ? "bed" : "beds"}, {p.baths} {p.baths === 1 ? "bath" : "baths"}.</p><ul className="amenities">{p.amenities.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        {photos.length > 1 && <Gallery photos={photos} name={p.name} />}
        <BookingPanel property={p} taken={taken} today={now} initial={{ checkIn: usable ? a : "", checkOut: usable ? b : "", guests }} />
        <section className="where"><h2>Where you&apos;ll be</h2><p className="lead">{p.nearby}</p><div className="mapwrap short"><StayMap zoom={11} pins={[{ slug: p.slug, name: p.name, label: p.town, lat: p.lat, lng: p.lng, href: "" }]} /></div></section>
      </div>
    </>
  );
}
