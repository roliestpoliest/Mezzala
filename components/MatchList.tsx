"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ImpactBadge } from "@/components/ImpactBadge";
import type { Match } from "@/lib/data";
import { cn } from "@/lib/utils";
import { formatShortDate, dayOfWeek, tzLabel, isWeekend } from "@/lib/time";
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
    <div className="border-t-2 border-ink">
      <div className="hidden items-center border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted lg:grid lg:grid-cols-[80px_minmax(72px,100px)_minmax(110px,140px)_minmax(180px,240px)_minmax(0,1.5fr)_minmax(65px,85px)_minmax(96px,120px)] lg:gap-4 lg:pr-4">
        <div>Date</div>
        <div>Day</div>
        <div>Host City</div>
        <div>Impact window</div>
        <div>Match</div>
        <div>Stage</div>
        <div className="text-right">Impact</div>
      </div>
      {visible.map((m) => {
        const d = formatShortDate(m.date);
        const tz = tzLabel(m.tz);
        return (
          <Link
            key={m.id}
            href={`/match/${m.id}`}
            className={cn(
              "block border-b border-rule py-5 text-ink hover:bg-rule/40 lg:grid lg:grid-cols-[80px_minmax(72px,100px)_minmax(110px,140px)_minmax(180px,240px)_minmax(0,1.5fr)_minmax(65px,85px)_minmax(96px,120px)] lg:items-center lg:gap-4 lg:py-5 lg:pr-4",
            )}
          >
            <div className="flex items-start justify-between gap-3 lg:contents">
              <div className="min-w-0">
                <div className="font-display text-[28px] font-bold leading-none tracking-tight lg:text-2xl">
                  {d.month} {d.day}
                </div>
                <div className="mt-1 text-xs font-medium text-muted lg:hidden">
                  {dayOfWeek(m.date)}
                </div>
              </div>
              <div className="lg:hidden">
                <ImpactBadge score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />
              </div>
              <div className="hidden min-w-0 text-sm lg:block">{dayOfWeek(m.date)}</div>
              <div className="hidden min-w-0 truncate text-sm lg:block">
                {m.hostCity}, {m.state}
              </div>
              <div className="hidden min-w-0 lg:block">
                <div className="truncate text-sm font-semibold">
                  {convertTime(m.windows.arrival, format)} → {convertTime(m.windows.egressClear, format)} {tz}
                </div>
                <div className="mt-0.5 truncate text-xs text-muted">
                  Kickoff {convertTime(m.kickoffLocal, format)} · Egress clear {convertTime(m.windows.egressClear, format)}
                </div>
              </div>
            </div>
            <div className="mt-3 min-w-0 lg:mt-0">
              <div className="truncate text-[15px] font-semibold">
                {m.teams[0]} vs {m.teams[1]}
              </div>
              <div className="mt-0.5 text-xs text-muted">
                {m.hostCity}, {m.state}
              </div>
              <div className="mt-0.5 text-xs text-muted">
                <span className="lg:hidden">{m.stage} · </span>
                {m.stadium} · {m.capacity.toLocaleString()} cap
              </div>
            </div>
            <div className="mt-3 border-t border-dashed border-rule pt-3 lg:hidden">
              <div className="text-[13px] font-semibold">
                {convertTime(m.windows.arrival, format)} → {convertTime(m.windows.egressClear, format)} {tz}
              </div>
              <div className="mt-0.5 text-[11px] text-muted">
                Kickoff {convertTime(m.kickoffLocal, format)} · Egress clear {convertTime(m.windows.egressClear, format)}
              </div>
            </div>
            <div className="hidden min-w-0 truncate text-sm lg:block">{m.stage}</div>
            <div className="hidden min-w-0 justify-end lg:flex lg:pr-2">
              <ImpactBadge score={m.impactScore} reason={m.impactReason} details={m.impactDetails} />
            </div>
          </Link>
        );
      })}
      {showToggle ? (
        <div className="flex items-center justify-between gap-4 py-5">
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
