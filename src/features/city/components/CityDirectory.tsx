"use client";

import { useMemo, useState } from "react";
import { DataView, VIEW_TABS } from "@/components/DataView";
import { DataTable } from "@/components/DataView/DataTable";
import { cityColumns } from "@/features/city/columns/cityColumns";
import { MatchCalendar } from "@/features/match/components/MatchCalendar";
import { MatchMapClient } from "@/features/match/components/MatchMapClient";
import { metroDetailRowsFromMatches } from "@/features/city/utils/metros";
import type { Match } from "@/lib/data";

type ViewKey = "list" | "calendar" | "map";

export function CityDirectory({ matches }: { matches: Match[] }) {
  const [view, setView] = useState<ViewKey>("list");
  const rows = useMemo(() => metroDetailRowsFromMatches(matches), [matches]);
  const subtitle = "Alphabetical host-city directory";

  return (
    <DataView view={view} onViewChange={setView}>
      <DataView.Header>
        <DataView.Tabs items={VIEW_TABS} />
        <DataView.Count>
          Showing <strong className="font-semibold text-ink"> {view === "list" ? `${rows.length} cities` : `${matches.length} matches`} </strong>
        </DataView.Count>
      </DataView.Header>
      <DataView.Panel value="list">
        <DataTable
          data={rows}
          columns={cityColumns}
          getRowId={(c) => c.slug}
          rowHref={(c) => `/city/${c.slug}`}
        />
      </DataView.Panel>
      <DataView.Panel value="calendar">
        <MatchCalendar matches={matches} />
      </DataView.Panel>
      <DataView.Panel value="map">
        <MatchMapClient matches={matches} />
      </DataView.Panel>
    </DataView>
  );
}
