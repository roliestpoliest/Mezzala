"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ImpactBadge } from "@/components/ImpactBadge";
import { DataList } from "@/components/DataList";
import type { Match } from "@/lib/data";
import { formatShortDate, dayOfWeek, tzLabel } from "@/lib/time";
import { useTimeFormat, convertTime } from "@/lib/time-format-context";

const INITIAL_VISIBLE = 8;

export function MatchList({
  matches,
  collapsible = true,
}: {
  matches: Match[];
  collapsible?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const { format } = useTimeFormat();

  if (matches.length === 0) {
    return <p className="py-12 text-center text-muted">No matches near this city.</p>;
  }

  const showToggle = collapsible && matches.length > INITIAL_VISIBLE;
  const visible = expanded || !showToggle ? matches : matches.slice(0, INITIAL_VISIBLE);

  return (
    <div className="w-full overflow-x-hidden">
      <DataList
        desktopAt="md"
        gridClassName="md:grid-cols-[60px_minmax(60px,80px)_minmax(90px,120px)_minmax(140px,180px)_minmax(0,1fr)_minmax(55px,70px)_minmax(80px,100px)] md:pr-4"
        columns={[
          { id: "date", label: "Date" },
          { id: "day", label: "Day" },
          { id: "city", label: "Host City" },
          {
            id: "impactWindow",
            label: "Impact window",
            cellClassName: "mt-3 block border-t border-dashed border-rule pt-3 lg:mt-0 lg:border-0 lg:pt-0",
          },
          { id: "match", label: "Match", cellClassName: "mt-3 block lg:mt-0" },
          { id: "stage", label: "Stage" },
          { id: "impact", label: "Impact", headerClassName: "text-right", cellClassName: "lg:flex lg:justify-end lg:pr-2" },
        ]}
        rows={visible.map((m) => {
          const d = formatShortDate(m.date);
          const tz = tzLabel(m.stadium.metro.timezone);
          const impactWindow = `${convertTime(m.windows.arrival, format)} → ${convertTime(m.windows.egressClear, format)} ${tz}`;
          const egress = convertTime(m.windows.egressClear, format);
          const kickoff = convertTime(m.kickoffLocal, format);
          const matchLabel = `${m.teams[0]} vs ${m.teams[1]}`;
          const locationLabel = `${m.stadium.city}, ${m.stadium.metro.state}`;

          return {
            key: m.id,
            href: `/match/${m.id}`,
            mobile: (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-[28px] font-bold leading-none tracking-tight lg:text-2xl">
                      {d.month} {d.day}
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted">{dayOfWeek(m.date)}</div>
                  </div>
                  <ImpactBadge score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />
                </div>
              </>
            ),
            cells: [
              <div key="date" className="font-display text-2xl font-bold leading-none tracking-tight md:text-lg">
                {d.month} {d.day}
              </div>,
              <div key="day" className="min-w-0 text-sm md:text-xs">{dayOfWeek(m.date)}</div>,
              <div key="city" className="min-w-0 truncate text-sm md:text-xs">{locationLabel}</div>,
              <div key="impactWindow" className="min-w-0">
                <div className="truncate text-[13px] font-semibold md:text-xs">{impactWindow}</div>
                <div className="mt-0.5 truncate text-[11px] text-muted md:text-[10px]">Kickoff {kickoff} · Egress clear {egress}</div>
              </div>,
              <div key="match" className="min-w-0">
                <div className="truncate text-[15px] font-semibold md:text-sm">{matchLabel}</div>
                <div className="mt-0.5 text-xs text-muted md:text-[11px]">
                  {locationLabel}
                </div>
                <div className="mt-0.5 text-xs text-muted md:hidden">
                  {m.stadium.name} · {m.stadium.capacity.toLocaleString()} cap
                </div>
              </div>,
              <div key="stage" className="min-w-0 truncate text-sm md:text-xs">{m.stage.name}</div>,
              <ImpactBadge key="impact" score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />,
            ],
          };
        })}
      />
      {showToggle ? (
        <div className="relative z-50 flex items-center justify-between gap-4 py-5">
          <span className="text-xs text-muted md:text-sm">
            Showing{" "}
            <span className="font-semibold text-ink">
              {visible.length} of {matches.length}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white"
          >
            {expanded ? (
              <>
                Show less
                <ChevronUp className="size-4" strokeWidth={1.5} />
              </>
            ) : (
              <>
                Show all {matches.length}
                <ChevronDown className="size-4" strokeWidth={1.5} />
              </>
            )}
          </button>
        </div>
      ) : null}
    </div>
  );
}
