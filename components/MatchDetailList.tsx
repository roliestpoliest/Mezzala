import type { ReactNode } from "react";
import { ImpactBadge } from "@/components/ImpactBadge";
import type { Match } from "@/lib/data";

type Item = { label: string; value: ReactNode };

export function MatchDetailList({ items }: { items: Item[] }) {
  return (
    <dl className="flex flex-col">
      {items.map((it) => (
        <div
          key={it.label}
          className="flex flex-col gap-1 border-b border-rule pb-4 pt-4 md:flex-row md:items-baseline md:gap-6 md:pt-4"
        >
          <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
            {it.label}
          </dt>
          <dd className="text-[15px] text-ink md:text-base">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MatchImpactCard({ match }: { match: Match }) {
  return (
    <aside className="border border-rule p-5 md:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs">
        Traffic impact
      </p>
      <div className="mt-3" data-tooltip-boundary>
        <ImpactBadge
          score={match.impactScore}
          reason={match.impactReason}
          details={match.impactDetails}
        />
      </div>
      <p className="mt-5 text-[15px] leading-[1.5] text-ink md:text-base">{match.impactReason}</p>
      <p className="mt-5 border-t border-rule pt-4 text-xs text-muted">
        Scoring uses estimated peak vehicles per hour bucketed by tournament quantile.
      </p>
    </aside>
  );
}
