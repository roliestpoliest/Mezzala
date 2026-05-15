"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CityFilter } from "@/components/CityFilter";
import { ViewTabs, type ViewKey } from "@/components/ViewTabs";
import { MatchList } from "@/components/MatchList";
import { MatchCalendar } from "@/components/MatchCalendar";
import { MatchMapClient } from "@/components/MatchMapClient";
import { metrosFromMatches, matchesForMetro } from "@/lib/metros";
import type { Match } from "@/lib/data";

type Props = {
  matches: Match[];
  initialCity?: string | null;
  showCityFilter?: boolean;
};

export function CityView({ matches, initialCity = null, showCityFilter = true }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const view = (params.get("view") as ViewKey | null) ?? "list";
  const [city, setCity] = useState<string | null>(initialCity);

  const cities = useMemo(() => metrosFromMatches(matches), [matches]);
  const filtered = city ? matchesForMetro(matches, city) : matches;
  const showTopCityFilter = showCityFilter && view !== "map";
  const showMapCityFilter = showCityFilter && view === "map";

  const setView = (v: ViewKey) => {
    const sp = new URLSearchParams(params);
    sp.set("view", v);
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  };

  return (
    <div className="w-full overflow-x-hidden">
      <div className="flex flex-col gap-3 border-y border-rule px-5 py-5 sm:gap-4 md:flex-row md:items-center md:gap-5 md:px-8 lg:px-16 md:py-6 lg:py-6">
        {showTopCityFilter ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 md:gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs">
              Your city
            </span>
            <CityFilter cities={cities} value={city} onChange={setCity} />
          </div>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 md:ml-auto md:gap-5">
          <ViewTabs value={view} onChange={setView} />
          <span className="text-xs text-muted md:text-sm">
            Showing <span className="font-semibold text-ink">{filtered.length} matches</span>
          </span>
        </div>
      </div>
      <section className="w-full overflow-x-hidden px-5 py-8 md:px-8 lg:px-16 md:py-12">
        {showMapCityFilter ? (
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 md:mb-8 md:gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs">
              Your city
            </span>
            <CityFilter cities={cities} value={city} onChange={setCity} />
          </div>
        ) : null}
        {view === "list" ? <MatchList matches={filtered} collapsible={!city} /> : null}
        {view === "calendar" ? <MatchCalendar matches={filtered} /> : null}
        {view === "map" ? <MatchMapClient matches={filtered} /> : null}
      </section>
    </div>
  );
}
