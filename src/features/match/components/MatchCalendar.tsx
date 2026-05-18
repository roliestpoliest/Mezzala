"use client";

import Link from "next/link";
import React, { useState } from "react";
import type { Match } from "@/lib/data";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { isWeekend } from "@/features/match/utils/time";

const TONE = {
  1: "bg-[#E9F4EB] text-impact-low",
  2: "bg-[#FFF2DD] text-impact-med",
  3: "bg-[#FEEEEE] text-impact-high",
} as const;

type DayCell = { iso: string; day: number; matches: Match[]; maxScore: 0 | 1 | 2 | 3 };

function buildMonth(year: number, month: number, byDate: Map<string, Match[]>): DayCell[] {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = first.getUTCDay();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: DayCell[] = [];
  for (let i = 0; i < lead; i++) cells.push({ iso: "", day: 0, matches: [], maxScore: 0 });
  for (let d = 1; d <= total; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const ms = byDate.get(iso) ?? [];
    const maxScore = ms.reduce<0 | 1 | 2 | 3>(
      (acc, m) => (m.impactScore > acc ? m.impactScore : acc),
      0,
    );
    cells.push({ iso, day: d, matches: ms, maxScore });
  }
  return cells;
}

export function MatchCalendar({ matches }: { matches: Match[] }) {
  const byDate = new Map<string, Match[]>();
  for (const m of matches) {
    const arr = byDate.get(m.date) ?? [];
    arr.push(m);
    byDate.set(m.date, arr);
  }
  const months = [
    { y: 2026, m: 5, label: "June 2026" },
    { y: 2026, m: 6, label: "July 2026" },
  ];
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  function openPopoverFor(iso: string, value: boolean) {
    setOpenMap((s) => ({ ...s, [iso]: value }));
  }

  return (
    <div className="w-full overflow-x-clip">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        {months.map(({ y, m, label }) => {
          const cells = buildMonth(y, m, byDate);
          return (
            <section key={label}>
              <h3 className="mb-3 font-display text-xl font-bold tracking-tight md:mb-4 md:text-2xl">
                {label}
              </h3>
              <div className="grid grid-cols-7 gap-px bg-rule text-[10px] font-semibold uppercase tracking-widest text-muted md:text-[11px]">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <div key={i} className="bg-white p-1.5 text-center md:p-2">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-px bg-rule">
                {cells.map((c, i) => (
                  <div
                    key={i}
                    onClick={(e) => {
                      const target = e.target as HTMLElement;
                      if (target && typeof target.closest === "function") {
                        const a = target.closest("a");
                        if (a) return;
                      }
                      if (!c.iso) return;
                      openPopoverFor(c.iso, true);
                    }}
                    onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        const target = e.target as HTMLElement;
                        if (target && typeof target.closest === "function") {
                          const a = target.closest("a");
                          if (a) return;
                        }
                        if (!c.iso) return;
                        openPopoverFor(c.iso, true);
                      }
                    }}
                    tabIndex={c.iso ? 0 : -1}
                    className={cn(
                      "min-h-14 cursor-pointer bg-white p-1.5 text-[11px] transition hover:shadow-sm hover:brightness-95 focus:brightness-95 md:min-h-20 md:p-2 md:text-xs",
                      c.iso && isWeekend(c.iso) ? "bg-[#F5F5F5]" : "",
                      c.maxScore === 0 ? "" : TONE[c.maxScore],
                    )}
                  >
                    {c.day > 0 ? (
                      <>
                        <div className="font-semibold">{c.day}</div>
                        <ul className="mt-1 space-y-0.5">
                          {c.matches.slice(0, 2).map((m) => (
                            <li
                              key={m.id}
                              className="truncate text-[9px] md:overflow-visible md:whitespace-normal md:break-words md:text-[10px]"
                            >
                              <Link href={`/match/${m.id}`} className="hover:underline">
                                {m.stadium.metro.code} · {m.teams[0].slice(0, 3)}–
                                {m.teams[1].slice(0, 3)}
                              </Link>
                            </li>
                          ))}
                          {c.matches.length > 2 ? (
                            <li className="text-[9px] text-muted md:text-[10px]">
                              <Popover
                                open={!!openMap[c.iso]}
                                onOpenChange={(o) => openPopoverFor(c.iso, o)}
                              >
                                <PopoverTrigger asChild>
                                  <button
                                    type="button"
                                    className="cursor-pointer px-1 py-0.5 hover:underline"
                                  >
                                    +{c.matches.length - 2}
                                  </button>
                                </PopoverTrigger>
                                <PopoverContent align="center" className="!w-fit !max-w-[calc(100vw-1rem)]">
                                  <ul className="max-w-[calc(100vw-2rem)] space-y-1 text-sm">
                                    {c.matches.slice(2).map((m) => (
                                      <li key={m.id}>
                                        <Link
                                          href={`/match/${m.id}`}
                                          className="block hover:underline"
                                        >
                                          {m.stadium.metro.code} · {m.teams[0]} – {m.teams[1]}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </PopoverContent>
                              </Popover>
                            </li>
                          ) : null}
                        </ul>
                      </>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
