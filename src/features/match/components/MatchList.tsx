"use client";

import { useMemo, useState } from "react";
import type { Match } from "@/lib/data";
import { DataTable } from "@/components/DataView/DataTable";
import { matchColumns } from "@/features/match/columns/matchColumns";
import { todayLocal } from "@/lib/date-utils";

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
  const [showPast, setShowPast] = useState(false);
  const today = todayLocal();

  const past = useMemo(() => matches.filter((m) => m.date < today), [matches, today]);
  const upcoming = useMemo(() => matches.filter((m) => m.date >= today), [matches, today]);
  const visible = showPast ? matches : upcoming;

  if (matches.length === 0) {
    return <p className="py-12 text-center text-muted">No matches near this city.</p>;
  }

  return (
    <div>
      {past.length > 0 && (
        <div className="flex justify-end px-5 pb-3 md:px-8 xl:px-16">
          <button
            type="button"
            onClick={() => setShowPast((s) => !s)}
            className="rounded border border-ink px-3 py-1.5 text-xs font-semibold uppercase tracking-widest transition-colors hover:bg-ink hover:text-white"
          >
            {showPast
              ? "Hide past matches"
              : `Show ${past.length} past match${past.length === 1 ? "" : "es"}`}
          </button>
        </div>
      )}
      {visible.length > 0 ? (
        <DataTable
          data={visible}
          columns={matchColumns}
          getRowId={(m) => String(m.id)}
          rowHref={(m) => `/match/${m.id}${from ? `?from=${from}` : ""}`}
          collapsible={collapsible ? { initial: 8 } : undefined}
          onExpandedChange={onExpandedChange}
        />
      ) : (
        <p className="py-12 text-center text-muted">All matches for this city have passed.</p>
      )}
    </div>
  );
}
