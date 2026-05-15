"use client";

import { useMemo, useState } from "react";
import { MatchCalendar } from "@/components/MatchCalendar";
import { MatchMapClient } from "@/components/MatchMapClient";
import { DataList } from "@/components/DataList";
import { ViewTabs, type ViewKey } from "@/components/ViewTabs";
import type { Match } from "@/lib/data";
import { metroDetailRowsFromMatches } from "@/lib/metros";

type Props = {
  matches: Match[];
};

export function CityDirectory({ matches }: Props) {
  const [view, setView] = useState<ViewKey>("list");
  const cities = useMemo(() => metroDetailRowsFromMatches(matches), [matches]);
  const subtitle =
    view === "list"
      ? "Alphabetical host-city directory"
      : view === "calendar"
        ? "All match-day events across the tournament"
        : "All stadium locations on the map";

  return (
    <div>
      <section className="border-b border-rule px-5 py-10 md:px-8 lg:px-16 md:py-12 lg:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-cobalt md:text-xs">
          Host cities
        </p>
        <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-7xl md:leading-[0.95]">
          Browse every host city.
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.5] text-muted md:mt-6 md:text-lg md:leading-7">
          Use the list, calendar, and map views to explore host cities, their match counts, stadiums,
          and date ranges.
        </p>
      </section>

      <div className="flex flex-col gap-4 border-y border-rule px-5 py-5 md:flex-row md:flex-wrap md:items-center md:gap-6 md:px-8 lg:px-16 md:py-6">
        <ViewTabs value={view} onChange={setView} />
        <span className="text-xs text-muted md:ml-auto md:text-sm">
          <span className="font-semibold text-ink">
            {view === "list" ? `${cities.length} cities` : `${matches.length} matches`}
          </span>{" "}
          · {subtitle}
        </span>
      </div>

      <section className="px-5 py-8 md:px-8 lg:px-16 md:py-12">
        {view === "list" ? (
          <DataList
            gridClassName="lg:grid-cols-[minmax(180px,1.2fr)_minmax(96px,120px)_minmax(140px,180px)_minmax(88px,110px)_minmax(0,1.3fr)]"
            columns={[
              { id: "city", label: "City" },
              { id: "region", label: "Region" },
              { id: "stadiums", label: "Stadiums" },
              { id: "matches", label: "Matches" },
              { id: "dateRange", label: "Date range" },
            ]}
            rows={cities.map((city) => ({
              key: city.slug,
              href: `/city/${city.slug}`,
              mobile: (
                <>
                  <div className="font-display text-[28px] font-bold leading-none tracking-tight lg:text-2xl">
                    {city.name}
                  </div>
                  <div className="mt-2 text-xs text-muted">{city.state}</div>
                  <div className="mt-2 text-xs text-muted">
                    {city.stadiums.slice(0, 2).join(", ")}
                    {city.stadiums.length > 2 ? ` +${city.stadiums.length - 2}` : ""}
                  </div>
                  <div className="mt-2 text-sm font-semibold text-ink">{city.matchCount}</div>
                  <div className="mt-2 text-xs text-muted">
                    {formatDate(city.firstDate)} – {formatDate(city.lastDate)}
                  </div>
                </>
              ),
              cells: [
                <div key="city" className="font-display text-2xl font-bold leading-none tracking-tight">{city.name}</div>,
                <div key="region" className="text-sm text-muted">{city.state}</div>,
                <div key="stadiums" className="text-sm text-muted">
                  {city.stadiums.slice(0, 2).join(", ")}
                  {city.stadiums.length > 2 ? ` +${city.stadiums.length - 2}` : ""}
                </div>,
                <div key="matches" className="text-sm font-semibold text-ink">{city.matchCount}</div>,
                <div key="dateRange" className="text-sm text-muted">
                  {formatDate(city.firstDate)} – {formatDate(city.lastDate)}
                </div>,
              ],
            }))}
          />
        ) : null}
        {view === "calendar" ? <MatchCalendar matches={matches} /> : null}
        {view === "map" ? <MatchMapClient matches={matches} /> : null}
      </section>
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}