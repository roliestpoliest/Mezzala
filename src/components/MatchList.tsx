"use client";

import type { Match } from "@/lib/data";
import { DataTable } from "@/components/DataView/DataTable";
import { matchColumns } from "@/components/DataView/columns/matchColumns";

export function MatchList({
  matches,
  collapsible = true,
  onExpandedChange,
  from,
}: {
  matches: Match[];
  collapsible?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  from?: string;
}) {
  if (matches.length === 0) {
    return <p className="py-12 text-center text-muted">No matches near this city.</p>;
  }
  return (
    <DataTable
      data={matches}
      columns={matchColumns}
      getRowId={(m) => String(m.id)}
      rowHref={(m) => `/match/${m.id}${from ? `?from=${from}` : ""}`}
      collapsible={collapsible ? { initial: 8 } : undefined}
      onExpandedChange={onExpandedChange}
    />
  );
}
