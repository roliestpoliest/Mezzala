import { notFound } from "next/navigation";
import Link from "next/link";
import { MatchDetailList, MatchImpactCard } from "@/features/match/components/MatchDetailList";
import { getMatches } from "@/lib/data";
import { tzLabel, formatLongDate } from "@/features/match/utils/time";
import { metroBySlug } from "@/features/city/utils/metros";

export function generateStaticParams() {
  return getMatches().map((m) => ({ id: String(m.id) }));
}

export default async function MatchPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> }) {
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  const all = getMatches();
  const m = all.find((x) => x.id === Number(id));
  if (!m) notFound();
  const fromCity = from ? metroBySlug(all, from) : undefined;

  const tz = tzLabel(m.stadium.metro.timezone);
  const items = [
    { label: "Date", value: formatLongDate(m.date) },
    { label: "Kickoff", value: `${m.kickoffLocal} ${tz}` },
    {
      label: "Impact window",
      value: `${m.windows.arrival} → ${m.windows.egressClear} ${tz}`,
    },
    { label: "Gates open", value: `${m.windows.gatesOpen} ${tz}` },
    { label: "Estimated end", value: `${m.windows.end} ${tz}` },
    { label: "Stadium capacity", value: `${m.stadium.capacity.toLocaleString()} seats` },
  ];

  return (
    <main className="w-full overflow-x-clip">
      <section className="border-b border-rule px-5 py-10 md:px-8 md:py-12 lg:px-16 lg:py-24">
        <Link
          href={fromCity ? `/city/${fromCity.slug}` : "/"}
          className="text-[11px] font-semibold uppercase tracking-widest text-cobalt hover:underline md:text-xs"
        >
          ← {fromCity ? `Back to ${fromCity.name}` : "Back to schedule"}
        </Link>
        <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-6xl md:leading-[1]">
          {m.teams[0]} vs {m.teams[1]}
        </h1>
        <p className="mt-3 text-sm text-muted md:text-lg">
          {m.stage.name} · {m.stadium.name} · {m.stadium.city}, {m.stadium.metro.state}
        </p>
      </section>
      <section className="grid gap-8 px-5 py-8 md:grid-cols-2 md:gap-12 md:px-8 md:py-12 lg:px-16">
        <div className="border-t-2 border-ink pt-6 md:pt-8">
          <MatchDetailList items={items} />
        </div>
        <div className="border-t-2 border-ink pt-6 md:pt-8">
          <MatchImpactCard match={m} />
        </div>
      </section>
    </main>
  );
}
