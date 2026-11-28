"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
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

/** City map: rounded, frameless, sits directly on the page. */
export default function CityMap({ center, places, className = "h-64 w-full", label = "map" }: { center: [number, number]; places: Place[]; className?: string; label?: string }) {
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  // If tiles never arrive (offline), stop pretending it is loading.
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={`relative isolate overflow-hidden rounded-[28px] shadow-[var(--shadow-lift)] ${className}`}>
      <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="h-full w-full" attributionControl zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ load: () => setLoaded(true) }}
        />
        {places.map((p) => (
          <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={8} pathOptions={{ weight: 3, fillOpacity: 1, className: MARKER_CLASS[p.type] }}>
            <Popup>
              <span className="block text-[14px] font-semibold text-ink">{p.name}</span>
              <span className="mt-1 block text-[13px] leading-snug text-ink-2">{p.note}</span>
              {p.transit && <span className="mt-1.5 block text-[12.5px] text-muted">{p.transit}</span>}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 z-[500] grid place-items-center bg-sunk px-6 text-center" role="status">
          <span className="text-[14px] text-muted">{slow ? `The ${label} tiles are unavailable offline. The places are listed below.` : `Loading ${label}`}</span>
        </div>
      )}
    </div>
  );
}
