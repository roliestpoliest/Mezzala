"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { MetroDetailRow } from "@/features/city/utils/metros";

function formatStadiums(list: string[]): string {
  if (list.length === 0) return "";
  if (list.length <= 2) return list.join(", ");
  return `${list.slice(0, 2).join(", ")} +${list.length - 2}`;
}

function monShortDay(iso: string): string {
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function dateRangeLabel(first: string, last: string): string {
  if (first === last) return monShortDay(first);
  return `${monShortDay(first)} – ${monShortDay(last)}`;
}

function CityHeadline({ c }: { c: MetroDetailRow }) {
  return (
    <div className="font-display text-[28px] font-bold leading-none tracking-tight">{c.name}</div>
  );
}

function StadiumsLine({ c }: { c: MetroDetailRow }) {
  return <div className="text-sm text-muted">{formatStadiums(c.stadiums)}</div>;
}

function MatchesCount({ c }: { c: MetroDetailRow }) {
  return (
    <div className="text-sm font-semibold text-ink">
      {c.matchCount} match{c.matchCount === 1 ? "" : "es"}
    </div>
  );
}

function DateRangeLine({ c }: { c: MetroDetailRow }) {
  return <div className="text-sm text-muted">{dateRangeLabel(c.firstDate, c.lastDate)}</div>;
}

export const cityColumns: ColumnDef<MetroDetailRow>[] = [
  {
    id: "city",
    header: () => "City",
    cell: ({ row }) => (
      <div className="font-display text-2xl font-bold leading-none tracking-tight">
        {row.original.name}
      </div>
    ),
    meta: {
      gridWidth: { md: "minmax(140px,1.2fr)", lg: "minmax(180px,1.4fr)" },
      mobileCell: (c) => <CityHeadline c={c} />,
    },
  },
  {
    id: "region",
    header: () => "Region",
    cell: ({ row }) => (
      <div className="min-w-0 truncate text-sm text-muted">{row.original.state}</div>
    ),
    meta: {
      gridWidth: { md: "minmax(80px,100px)", lg: "minmax(96px,120px)" },
    },
  },
  {
    id: "stadiums",
    header: () => "Stadiums",
    cell: ({ row }) => (
      <div className="min-w-0 truncate text-sm text-muted">
        {formatStadiums(row.original.stadiums)}
      </div>
    ),
    meta: {
      gridWidth: { md: "minmax(140px,1fr)", lg: "minmax(160px,1.1fr)" },
      mobileCell: (c) => <StadiumsLine c={c} />,
    },
  },
  {
    id: "matches",
    header: () => "Matches",
    cell: ({ row }) => (
      <div className="text-sm font-semibold text-ink">{row.original.matchCount}</div>
    ),
    meta: {
      gridWidth: { md: "minmax(72px,88px)", lg: "minmax(88px,110px)" },
      mobileCell: (c) => <MatchesCount c={c} />,
    },
  },
  {
    id: "dateRange",
    header: () => "Dates",
    cell: ({ row }) => (
      <div className="min-w-0 truncate text-sm text-muted">
        {dateRangeLabel(row.original.firstDate, row.original.lastDate)}
      </div>
    ),
    meta: {
      gridWidth: { md: "minmax(120px,180px)", lg: "minmax(140px,200px)" },
      mobileCell: (c) => <DateRangeLine c={c} />,
    },
  },
];
