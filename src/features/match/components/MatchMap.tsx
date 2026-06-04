"use client";

import { useEffect, useMemo, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Match } from "@/lib/data";

const COLORS = { 1: "#2F7D3A", 2: "#C77D11", 3: "#B71C1C" } as const;

type VenueAgg = { match: Match; count: number; maxScore: 1 | 2 | 3 };

export function MatchMap({ matches }: { matches: Match[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);

  const venues = useMemo<VenueAgg[]>(() => {
    const map = new Map<number, VenueAgg>();
    for (const m of matches) {
      const key = m.stadium.id;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (m.impactScore > existing.maxScore) existing.maxScore = m.impactScore;
      } else {
        map.set(key, { match: m, count: 1, maxScore: m.impactScore });
      }
    }
    return [...map.values()];
  }, [matches]);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView([39, -98], 3);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 18,
      }).addTo(map);
      mapRef.current = map;

      const layer = L.layerGroup().addTo(map);
      const bounds = L.latLngBounds([]);
      for (const v of venues) {
        const stadium = v.match.stadium;
        const radius = 8 + Math.sqrt(stadium.capacity) / 80;
        L.circleMarker([stadium.coordinates.lat, stadium.coordinates.lng], {
          radius,
          color: COLORS[v.maxScore],
          fillColor: COLORS[v.maxScore],
          fillOpacity: 0.7,
          weight: 1.5,
        })
          .bindPopup(
            `<strong>${stadium.name}</strong><br/><a href="/city/${stadium.metro.slug}" style="color:#2563eb;text-decoration:underline">${stadium.metro.name}</a><br/>${v.count} match${v.count > 1 ? "es" : ""}`,
          )
          .addTo(layer);
        bounds.extend([stadium.coordinates.lat, stadium.coordinates.lng]);
      }
      if (venues.length > 0) map.fitBounds(bounds, { padding: [40, 40] });

      cleanup = () => {
        map.remove();
        mapRef.current = null;
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [venues]);

  return (
    <div
      ref={containerRef}
      className="relative z-0 h-[420px] w-full border border-rule md:h-[560px]"
    />
  );
}
