import Image from "next/image";
import { photosFor } from "@/lib/photos";
import type { Property } from "@/lib/properties";
import { Art } from "./Art";

/** A home's first photo, or its illustration when it has none. */
export function HomePicture({ home: p, sizes, wide = false, described = false }: { home: Property; sizes: string; wide?: boolean; described?: boolean }) {
  const [cover] = photosFor(p.slug);
  if (cover) return <Image className="art photo" src={cover.src} width={cover.width} height={cover.height} sizes={sizes} style={{ objectPosition: cover.focus }} preload={wide} alt={described ? cover.caption || `Photo of ${p.name}` : ""} />;
  return <Art house={p.house} light={p.light} id={p.slug} wide={wide} title={described ? `Illustration of ${p.name}` : undefined} />;
}
