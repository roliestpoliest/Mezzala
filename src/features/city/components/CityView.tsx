"use client";

import { useMemo, useState } from "react";
import { DataView, VIEW_TABS } from "@/components/DataView";
import { useHashView } from "@/components/DataView/useHashView";
import { CityFilter } from "@/features/city/components/CityFilter";
import { MatchList } from "@/features/match/components/MatchList";
import { MatchCalendar } from "@/features/match/components/MatchCalendar";
import { MatchMapClient } from "@/features/match/components/MatchMapClient";
import type { Match } from "@/lib/data";
import { metrosFromMatches } from "@/features/city/utils/metros";

const INITIAL = 8;

export function CityView({ matches, showCityFilter = true, defaultFrom }: { matches: Match[]; showCityFilter?: boolean; defaultFrom?: string }) {
  const [view, setView] = useHashView();
  const [citySlug, setCitySlug] = useState<string | null>(null);
  const [listExpanded, setListExpanded] = useState(false);
  const cities = useMemo(() => metrosFromMatches(matches), [matches]);
  const filtered = useMemo(
    () => (citySlug ? matches.filter((m) => m.stadium.metro.slug === citySlug) : matches),
    [matches, citySlug],
  );

  const collapsible = !citySlug && showCityFilter;
  const visibleCount = collapsible && !listExpanded ? Math.min(INITIAL, filtered.length) : filtered.length;
  const matchFrom = citySlug ?? defaultFrom ?? undefined;

  return (
    <DataView view={view} onViewChange={setView}>
      <DataView.Header>
        {showCityFilter ? (
          <DataView.Filter label="City">
            <CityFilter cities={cities} value={citySlug} onChange={setCitySlug} />
          </DataView.Filter>
        ) : null}
        <DataView.Tabs items={VIEW_TABS} />
        <DataView.Count>
          {visibleCount < filtered.length ? (
            <>Showing <strong className="font-semibold text-ink">{visibleCount} of {filtered.length} matches</strong></>
          ) : (
            <>Showing <strong className="font-semibold text-ink">{filtered.length}</strong> {filtered.length === 1 ? "match" : "matches"}</>
          )}
        </DataView.Count>
      </DataView.Header>
      <DataView.Panel value="list">
        <MatchList matches={filtered} collapsible={collapsible} onExpandedChange={setListExpanded} from={matchFrom} />
      </DataView.Panel>
      <DataView.Panel value="calendar">
        <MatchCalendar matches={filtered} />
      </DataView.Panel>
      <DataView.Panel value="map">
        <MatchMapClient matches={filtered} />
      </DataView.Panel>
    </DataView>
  );
}
