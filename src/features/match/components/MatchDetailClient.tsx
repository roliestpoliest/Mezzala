"use client";

import { useTimeFormat, convertTime } from "@/lib/time-format-context";
import { MatchDetailList } from "@/features/match/components/MatchDetailList";
import { tzLabel, formatLongDate } from "@/features/match/utils/time";
import type { Match } from "@/lib/data";

export function MatchDetailClient({ match: m }: { match: Match }) {
  const { format } = useTimeFormat();
  const tz = tzLabel(m.stadium.metro.timezone);

  const items = [
    { label: "Date", value: formatLongDate(m.date) },
    { label: "Kickoff", value: `${convertTime(m.kickoffLocal, format)} ${tz}` },
    {
      label: "Impact window",
      value: `${convertTime(m.windows.arrival, format)} → ${convertTime(m.windows.egressClear, format)} ${tz}`,
    },
    { label: "Gates open", value: `${convertTime(m.windows.gatesOpen, format)} ${tz}` },
    { label: "Estimated end", value: `${convertTime(m.windows.end, format)} ${tz}` },
    { label: "Stadium capacity", value: `${m.stadium.capacity.toLocaleString()} seats` },
  ];

  return <MatchDetailList items={items} />;
}
