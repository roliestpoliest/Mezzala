"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { Match } from "@/lib/data";
import { ImpactBadge } from "@/components/ImpactBadge";
import { tzLabel } from "@/features/match/utils/time";
import { useTimeFormat, convertTime } from "@/lib/time-format-context";

function MonthDay({ iso }: { iso: string }) {
  const d = new Date(iso + "T12:00:00Z");
  const month = d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const day = d.toLocaleDateString("en-US", { day: "2-digit", timeZone: "UTC" });
  return (
    <span>
      {month} {day}
    </span>
  );
}

function DayShort({ iso }: { iso: string }) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function DateHeadline({ m }: { m: Match }) {
  const d = new Date(m.date + "T12:00:00Z");
  const month = d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const day = d.toLocaleDateString("en-US", { day: "2-digit", timeZone: "UTC" });
  const weekday = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
  return (
    <div>
      <div className="font-display text-[28px] font-bold leading-none tracking-tight">
        {month} {day}
      </div>
      <div className="mt-1 text-xs font-medium text-muted">{weekday}</div>
    </div>
  );
}

function MatchSummary({ m }: { m: Match }) {
  const { format } = useTimeFormat();
  return (
    <div className="min-w-0">
      <div className="truncate text-[15px] font-semibold">
        {m.teams[0]} vs {m.teams[1]}
      </div>
      <div className="mt-0.5 text-xs text-muted">
        {m.stadium.city}, {m.stadium.metro.state}
      </div>
      <div className="mt-0.5 text-xs text-muted md:hidden">
        {m.stadium.name} · {m.stadium.capacity.toLocaleString()} cap
      </div>
      <div className="mt-3 border-t border-dashed border-rule pt-3 md:hidden">
        <div className="truncate text-[13px] font-semibold">
          {convertTime(m.windows.arrival, format)} → {convertTime(m.windows.egressClear, format)}{" "}
          {tzLabel(m.stadium.metro.timezone)}
        </div>
        <div className="mt-0.5 truncate text-[11px] text-muted">
          Kickoff {convertTime(m.kickoffLocal, format)} · Egress clear{" "}
          {convertTime(m.windows.egressClear, format)}
        </div>
      </div>
    </div>
  );
}

function ImpactWindowCell({ m }: { m: Match }) {
  const { format } = useTimeFormat();
  const tz = tzLabel(m.stadium.metro.timezone);
  return (
    <div className="min-w-0">
      <div className="truncate text-[13px] font-semibold md:text-xs">
        {convertTime(m.windows.arrival, format)} → {convertTime(m.windows.egressClear, format)} {tz}
      </div>
      <div className="mt-0.5 truncate text-[11px] text-muted md:text-[10px]">
        Kickoff {convertTime(m.kickoffLocal, format)} · Egress clear{" "}
        {convertTime(m.windows.egressClear, format)}
      </div>
    </div>
  );
}

function MatchTitleCell({ m }: { m: Match }) {
  return (
    <div className="min-w-0">
      <div className="truncate text-sm font-semibold">
        {m.teams[0]} vs {m.teams[1]}
      </div>
      <div className="mt-0.5 text-[11px] text-muted">
        {m.stadium.city}, {m.stadium.metro.state}
      </div>
    </div>
  );
}

export const matchColumns: ColumnDef<Match>[] = [
  {
    id: "date",
    header: () => "Date",
    cell: ({ row }) => (
      <div className="font-display text-2xl font-bold leading-none tracking-tight md:text-lg">
        <MonthDay iso={row.original.date} />
      </div>
    ),
    meta: {
      gridWidth: { md: "50px", lg: "60px", xl: "72px" },
      mobileCell: (m) => <DateHeadline m={m} />,
    },
  },
  {
    id: "day",
    header: () => "Day",
    cell: ({ row }) => (
      <div className="min-w-0 text-sm md:text-xs">
        <DayShort iso={row.original.date} />
      </div>
    ),
    meta: {
      gridWidth: { md: "40px", lg: "52px", xl: "60px" },
    },
  },
  {
    id: "city",
    header: () => "City",
    cell: ({ row }) => (
      <div className="min-w-0 truncate text-sm md:text-xs">{row.original.stadium.metro.name}</div>
    ),
    meta: {
      gridWidth: {
        md: "minmax(110px,1fr)",
        lg: "minmax(150px,1fr)",
        xl: "minmax(170px,1fr)",
      },
    },
  },
  {
    id: "impactWindow",
    header: () => "Impact window",
    cell: ({ row }) => <ImpactWindowCell m={row.original} />,
    meta: {
      gridWidth: {
        md: "minmax(150px,170px)",
        lg: "minmax(170px,1fr)",
        xl: "minmax(180px,1fr)",
      },
    },
  },
  {
    id: "match",
    header: () => "Match",
    cell: ({ row }) => <MatchTitleCell m={row.original} />,
    meta: {
      gridWidth: {
        md: "minmax(180px,1fr)",
        lg: "minmax(240px,1fr)",
        xl: "minmax(280px,1fr)",
      },
      mobileCell: (m) => <MatchSummary m={m} />,
    },
  },
  {
    id: "stage",
    header: () => "Stage",
    cell: ({ row }) => (
      <div className="min-w-0 truncate text-sm md:text-xs">{row.original.stage.code}</div>
    ),
    meta: {
      gridWidth: { md: "40px", lg: "52px", xl: "60px" },
    },
  },
  {
    id: "impact",
    header: () => "Impact",
    cell: ({ row }) => (
      <ImpactBadge
        score={row.original.impactScore}
        reason={row.original.impactReason}
        details={row.original.impactDetails}
      />
    ),
    meta: {
      gridWidth: { md: "80px", lg: "96px", xl: "100px" },
      align: "right",
      mobileCell: (m) => (
        <ImpactBadge score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />
      ),
    },
  },
];
