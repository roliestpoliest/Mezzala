"use client";

import { useState, useRef, useEffect } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Match, Stage } from "@/lib/data";
import { ImpactBadge } from "@/components/ImpactBadge";
import { tzLabel, parseDateParts } from "@/features/match/utils/time";
import { useTimeFormat, convertTime } from "@/lib/time-format-context";

function MonthDay({ iso }: { iso: string }) {
  const { month, day } = parseDateParts(iso);
  return <span>{month} {day}</span>;
}

function DayShort({ iso }: { iso: string }) {
  return parseDateParts(iso).weekday;
}

function DateHeadline({ m }: { m: Match }) {
  const { month, day, weekday } = parseDateParts(m.date);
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

function StageCode({ stage }: { stage: Stage }) {
  const [open, setOpen] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const requestOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = setTimeout(() => setOpen(true), 100);
  };

  const requestClose = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    return () => {
      if (openTimer.current) clearTimeout(openTimer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <span className="relative">
      <span
        onMouseEnter={requestOpen}
        onMouseLeave={requestClose}
        className="cursor-default text-sm underline decoration-dotted underline-offset-2 md:text-xs"
      >
        {stage.code}
      </span>
      {open && (
        <span
          onMouseEnter={requestOpen}
          onMouseLeave={requestClose}
          className="pointer-events-auto absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap border border-ink bg-white px-3 py-2 text-xs font-medium text-ink shadow-lg"
        >
          {stage.name}
        </span>
      )}
    </span>
  );
}

export const matchColumns: ColumnDef<Match>[] = [
  {
    id: "date",
    header: () => "Date",
    cell: ({ row }) => (
      <div className="whitespace-nowrap font-display text-2xl font-bold leading-none tracking-tight md:text-lg">
        <MonthDay iso={row.original.date} />
      </div>
    ),
    meta: {
      gridWidth: { md: "82px", xl: "92px" },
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
      gridWidth: { md: "40px", xl: "48px" },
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
        md: "minmax(100px,140px)",
        xl: "minmax(140px,180px)",
      },
    },
  },
  {
    id: "impactWindow",
    header: () => "Impact window",
    cell: ({ row }) => <ImpactWindowCell m={row.original} />,
    meta: {
      gridWidth: {
        md: "minmax(155px,1.2fr)",
        xl: "minmax(200px,1.2fr)",
      },
    },
  },
  {
    id: "match",
    header: () => "Match",
    cell: ({ row }) => <MatchTitleCell m={row.original} />,
    meta: {
      gridWidth: {
        md: "minmax(155px,1.8fr)",
        xl: "minmax(240px,1.8fr)",
      },
      mobileCell: (m) => <MatchSummary m={m} />,
    },
  },
  {
    id: "stage",
    header: () => "Stage",
    cell: ({ row }) => <StageCode stage={row.original.stage} />,
    meta: {
      gridWidth: { md: "56px", xl: "72px" },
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
      gridWidth: { md: "80px", xl: "100px" },
      align: "right",
      mobileCell: (m) => (
        <ImpactBadge score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />
      ),
    },
  },
];
