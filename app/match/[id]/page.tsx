import { notFound } from "next/navigation";
import Link from "next/link";
import { ImpactBadge } from "@/components/ImpactBadge";
import { getMatches } from "@/lib/data";
import { formatLongDate, tzLabel } from "@/lib/time";
import { toSlug } from "@/lib/slug";

export function generateStaticParams() {
  return getMatches().map((m) => ({ id: String(m.id) }));
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = getMatches().find((x) => x.id === Number(id));
  if (!m) notFound();
  const tz = tzLabel(m.tz);
  return (
    <main className="px-5 py-10 md:px-16 md:py-24">
      <Link
        href={`/city/${toSlug(m.nearestMajorCity)}`}
        className="text-[11px] font-semibold uppercase tracking-widest text-cobalt hover:underline md:text-xs"
      >
        ← {m.nearestMajorCity}
      </Link>
      <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-6xl md:leading-[1]">
        {m.teams[0]} vs {m.teams[1]}
      </h1>
      <p className="mt-3 text-sm text-muted md:text-lg">
        {m.stage} · {m.stadium} · {m.hostCity}, {m.state}
      </p>
      <div className="mt-8 grid gap-8 border-t-2 border-ink pt-6 md:mt-12 md:grid-cols-2 md:gap-12 md:pt-8">
        <dl className="space-y-5 md:space-y-6">
          <Row label="Date">{formatLongDate(m.date)}</Row>
          <Row label="Kickoff">
            {m.kickoffLocal} {tz}
          </Row>
          <Row label="Impact window">
            {m.windows.arrival} → {m.windows.egressClear} {tz}
          </Row>
          <Row label="Gates open">
            {m.windows.gatesOpen} {tz}
          </Row>
          <Row label="Estimated end">
            {m.windows.end} {tz}
          </Row>
          <Row label="Stadium capacity">{m.capacity.toLocaleString()}</Row>
        </dl>
        <div className="border border-rule p-5 md:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs">
            Traffic impact
          </p>
          <div className="mt-3">
            <ImpactBadge score={m.impactScore} reason={m.impactReason} />
          </div>
          <p className="mt-5 text-[15px] text-ink md:mt-6 md:text-base">{m.impactReason}</p>
          <p className="mt-5 border-t border-rule pt-5 text-[11px] text-muted md:mt-6 md:pt-6 md:text-xs">
            Score estimates peak egress vehicles per hour from capacity, transit access, highway
            dispersal, rush-hour overlap, day, and stage. Buckets are quantiles across all 104
            tournament matches. See docs/impact-model.md.
          </p>
        </div>
      </div>
    </main>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-rule pb-4 md:flex-row md:items-baseline md:gap-6">
      <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted md:w-40 md:shrink-0 md:text-xs">
        {label}
      </dt>
      <dd className="text-[15px] text-ink md:text-base">{children}</dd>
    </div>
  );
}
