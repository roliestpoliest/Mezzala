// src/features/bracket/components/GroupTable.tsx
import type { GroupStanding, TeamRow } from "@/features/bracket/utils/group-standings";

function StatCell({
  value,
  bold,
  className,
}: {
  value: number;
  bold?: boolean;
  className?: string;
}) {
  return (
    <div
      className={[
        "w-[18px] text-center text-[11px]",
        bold ? "font-bold text-ink" : "text-muted",
        className ?? "",
      ].join(" ")}
    >
      {value}
    </div>
  );
}

function StatHead({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={[
        "w-[18px] text-center text-[8px] font-semibold",
        label === "Pts" ? "text-cobalt" : "text-[#9A9A9A]",
        className ?? "",
      ].join(" ")}
    >
      {label}
    </div>
  );
}

function TeamRowEl({ row }: { row: TeamRow }) {
  return (
    <div className="flex items-center border-b border-[#F2F2F2] px-[10px] py-[5px] last:border-0">
      <div className="min-w-0 flex-1 truncate text-[11px] font-semibold text-ink">{row.team}</div>
      <StatCell value={row.p} className="hidden sm:block" />
      <StatCell value={row.w} />
      <StatCell value={row.d} />
      <StatCell value={row.l} />
      <StatCell value={row.gd} className="hidden w-[20px] sm:block" />
      <StatCell value={row.pts} bold />
    </div>
  );
}

export function GroupTable({ group }: { group: GroupStanding }) {
  return (
    <div className="min-w-0 border border-rule bg-white">
      {/* Header */}
      <div className="bg-ink px-[10px] py-[7px]">
        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-white">
          {group.name}
        </span>
      </div>
      {/* Column headers */}
      <div className="flex items-center border-b border-rule bg-[#F5F5F5] px-[10px] py-[3px]">
        <div className="flex-1" />
        <StatHead label="P" className="hidden sm:block" />
        <StatHead label="W" />
        <StatHead label="D" />
        <StatHead label="L" />
        <StatHead label="GD" className="hidden w-[20px] sm:block" />
        <StatHead label="Pts" />
      </div>
      {/* Team rows */}
      {group.teams.map((row) => (
        <TeamRowEl key={row.team} row={row} />
      ))}
    </div>
  );
}
