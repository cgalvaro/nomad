"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { Place } from "@/lib/types";

/** Marker colours come from the design tokens (classes, so light/dark follow the theme). */
export const MARKER_CLASS: Record<Place["type"], string> = {
  University: "fill-accent stroke-surface",
  Housing: "fill-stamp stroke-surface",
  Transport: "fill-ink stroke-surface",
  Leisure: "fill-ok stroke-surface",
  Food: "fill-faint stroke-surface",
};

export default function CityMap({ center, places, className = "h-64 w-full" }: { center: [number, number]; places: Place[]; className?: string }) {
  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom={false} className={className} attributionControl zoomControl={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {places.map((p) => (
        <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={7} pathOptions={{ weight: 2.5, fillOpacity: 1, className: MARKER_CLASS[p.type] }}>
          <Popup>
            <span className="block text-[13px] font-semibold text-ink">{p.name}</span>
            <span className="mt-1 block text-[12px] leading-snug text-ink-2">{p.note}</span>
            {p.transit && <span className="mt-1.5 block font-mono text-[10.5px] text-muted">{p.transit}</span>}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
