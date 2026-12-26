"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/lib/photos";

export function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const step = (n: number) => setAt((i) => (i + n + photos.length) % photos.length);
  const label = (i: number) => photos[i].caption || `${name}, photo ${i + 1}`;
  const current = photos[at];
  return (
    <section className="gallery" aria-labelledby="photos-title">
      <h2 id="photos-title">Photos</h2>
      <ul>
        {photos.map((p, i) => (
          <li key={`${p.src}-${i}`}>
            <button type="button" aria-label={`Enlarge: ${label(i)}`} onClick={() => { setAt(i); dialog.current?.showModal(); }}>
              <Image className="art photo" src={p.src} width={p.width} height={p.height} sizes="(max-width: 640px) 50vw, 400px" alt="" />
            </button>
            {p.caption && <p className="soft">{p.caption}</p>}
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label={`Photos of ${name}`} onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        <Image key={current.src} src={current.src} width={current.width} height={current.height} sizes="95vw" alt={label(at)} />
        <div className="bar">
          <p aria-live="polite">{at + 1} of {photos.length}{current.caption && `: ${current.caption}`}</p>
          {photos.length > 1 && <><button type="button" className="ghost" onClick={() => step(-1)}>Previous</button><button type="button" className="ghost" onClick={() => step(1)}>Next</button></>}
          <button type="button" className="ghost" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </section>
  );
}
