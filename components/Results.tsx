"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { StayMap, type Pin } from "./StayMap";

export type Card = Pin & { town: string; facts: string; price: string; priceNote: string; art: ReactNode };

export function Results({ cards }: { cards: Card[] }) {
  const [active, setActive] = useState<string | null>(null);
  const pins = cards.map(({ slug, name, label, lat, lng, href }) => ({ slug, name, label, lat, lng, href }));
  return (
    <div className="results">
      <ul className="cards">
        {cards.map((c) => (
          <li key={c.slug} onMouseEnter={() => setActive(c.slug)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(c.slug)} onBlur={() => setActive(null)}>
            <Link href={c.href} className="card">
              <div className="frame">{c.art}</div>
              <div className="row"><h3>{c.name}</h3><strong>{c.price}</strong></div>
              <div className="row soft"><span>{c.town}</span><span>{c.priceNote}</span></div>
              <p className="soft">{c.facts}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mapwrap"><StayMap pins={pins} active={active} /></div>
    </div>
  );
}
