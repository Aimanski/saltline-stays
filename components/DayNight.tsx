"use client";
import { useState, type CSSProperties } from "react";
import type { House } from "@/lib/properties";
import { Art } from "./Art";

/** A before-and-after slider. The range input makes it work with touch, mouse and keyboard. */
export function DayNight({ house, name }: { house: House; name: string }) {
  const [x, setX] = useState(50);
  return (
    <div className="daynight" style={{ "--x": `${x}%` } as CSSProperties}>
      <Art house={house} light="noon" id="cmp-day" />
      <div className="after"><Art house={house} light="night" id="cmp-night" /></div>
      <span className="knob" aria-hidden="true"><svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2 2 8l6 6M18 2l6 6-6 6" /></svg></span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label={`Compare ${name} by day and by night`} aria-valuetext={`${x}% day, ${100 - x}% night`} />
    </div>
  );
}
