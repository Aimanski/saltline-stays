"use client";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";

export type Pin = { slug: string; name: string; label: string; lat: number; lng: number; href: string };

export function StayMap({ pins, active, zoom }: { pins: Pin[]; active?: string | null; zoom?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, Marker>());
  const key = JSON.stringify(pins);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let stopped = false;
    import("leaflet").then(({ default: L }) => {
      if (stopped || !box.current) return;
      map = L.map(box.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      const list: Pin[] = JSON.parse(key);
      markers.current.clear();
      for (const p of list) {
        const text = document.createElement("span");
        text.textContent = p.label;
        const marker = L.marker([p.lat, p.lng], { title: `${p.name}, ${p.label}`, alt: `${p.name}, ${p.label}`, icon: L.divIcon({ className: "pin", html: text, iconSize: [64, 30], iconAnchor: [32, 34] }) }).addTo(map);
        if (p.href) marker.on("click", () => { window.location.href = p.href; });
        markers.current.set(p.slug, marker);
      }
      if (list.length > 1) map.fitBounds(L.latLngBounds(list.map((p) => [p.lat, p.lng])), { padding: [48, 48] });
      else if (list[0]) map.setView([list[0].lat, list[0].lng], zoom ?? 11);
      else map.setView([44.8, -123.9], 7);
    });
    return () => { stopped = true; map?.remove(); };
  }, [key, zoom]);

  useEffect(() => {
    markers.current.forEach((m, slug) => {
      m.getElement()?.classList.toggle("on", slug === active);
      m.setZIndexOffset(slug === active ? 1000 : 0);
    });
  }, [active]);

  return <div ref={box} className="map" role="region" aria-label="Map of homes" />;
}
