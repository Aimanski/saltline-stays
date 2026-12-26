"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import type { Photo } from "@/lib/photos";

/** A full-screen photo that slowly moves closer and darkens into night as you scroll. */
export function SunsetHero({ photo, children }: { photo?: Photo; children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = hero.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const travel = el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0;
      el.style.setProperty("--p", p.toFixed(3));
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);

  return (
    <section className="hero" ref={hero}>
      <div className="stage">
        <div className="scene">
          {photo && <Image src={photo.src} fill sizes="100vw" preload alt="The sun setting beside Haystack Rock at Cannon Beach" />}
        </div>
        {children}
      </div>
    </section>
  );
}
