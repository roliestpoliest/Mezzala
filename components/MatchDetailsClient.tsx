"use client";

import { useTimeFormat, convertTime } from "@/lib/time-format-context";

interface MatchDetailsClientProps {
  kickoffLocal: string;
  arrivalWindow: string;
  egressClearWindow: string;
  gatesOpen: string;
  estimatedEnd: string;
  tz: string;
}

export function MatchDetailsClient({
  kickoffLocal,
  arrivalWindow,
  egressClearWindow,
  gatesOpen,
  estimatedEnd,
  tz,
}: MatchDetailsClientProps) {
  const { format } = useTimeFormat();

  return (
    <>
      <div className="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
        <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
          Kickoff
        </dt>
        <dd className="text-[15px] text-ink md:text-base">
          {convertTime(kickoffLocal, format)} {tz}
        </dd>
      </div>
      <div className="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
        <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
          Impact window
        </dt>
        <dd className="text-[15px] text-ink md:text-base">
          {convertTime(arrivalWindow, format)} → {convertTime(egressClearWindow, format)} {tz}
        </dd>
      </div>
      <div className="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
        <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
          Gates open
        </dt>
        <dd className="text-[15px] text-ink md:text-base">
          {convertTime(gatesOpen, format)} {tz}
        </dd>
      </div>
      <div className="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
        <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
          Estimated end
        </dt>
        <dd className="text-[15px] text-ink md:text-base">
          {convertTime(estimatedEnd, format)} {tz}
        </dd>
      </div>
    </>
  );
}
