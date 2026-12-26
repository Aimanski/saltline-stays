import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HomePicture } from "@/components/HomePicture";
import { CancelButton } from "@/components/CancelButton";
import { Checkout } from "@/components/Checkout";
import { PriceLines } from "@/components/PriceLines";
import { getBooking } from "@/lib/bookings";
import { formatDate, today } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { getProperty } from "@/lib/properties";

export const dynamic = "force-dynamic";
// The link is the key to the booking, so keep it out of search engines and referrers.
export const metadata: Metadata = { title: "Your booking", robots: { index: false }, referrer: "no-referrer" };

const TITLE = { held: "Finish your booking", confirmed: "You're booked", cancelled: "This booking is cancelled", expired: "Your hold has ended" };

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const b = await getBooking(await getDb(), (await params).id);
  const p = b && getProperty(b.propertySlug);
  if (!b || !p) notFound();
  return (
    <div className="band checkout">
      <div>
        <h1>{TITLE[b.status]}</h1>
        {b.status === "held" && <><Checkout id={b.id} expiresAt={b.expiresAt!} totalCents={b.quote.totalCents} /><CancelButton id={b.id} label="Release these dates" /></>}
        {b.status === "confirmed" && <>
          <p className="lead">{p.name} is yours, {b.guestName}. Save this page&apos;s link to come back to your booking.</p>
          <p className="soft">This demo doesn&apos;t send emails. Your booking reference is {b.id.slice(0, 8).toUpperCase()}.</p>
          {b.checkIn > today() && <CancelButton id={b.id} label="Cancel booking" />}
        </>}
        {(b.status === "cancelled" || b.status === "expired") && <><p className="lead">The dates are open again. No money was taken.</p><Link className="primary" href={`/stays/${p.slug}`}>Choose new dates</Link></>}
      </div>
      <aside className="ticket">
        <div className="frame"><HomePicture home={p} sizes="(max-width: 1000px) 100vw, 480px" /></div>
        <h2>{p.name}</h2><p className="soft">{p.town}, Oregon</p>
        <dl className="dates"><div><dt>Check-in</dt><dd>{formatDate(b.checkIn, true)}</dd></div><div><dt>Check-out</dt><dd>{formatDate(b.checkOut, true)}</dd></div><div><dt>Guests</dt><dd>{b.guests}</dd></div></dl>
        <PriceLines quote={b.quote} />
      </aside>
    </div>
  );
}
