import { notFound } from "next/navigation";
import Link from "next/link";
import { getMatches } from "@/lib/data";

export function generateStaticParams() {
  return getMatches().map((m) => ({ id: String(m.id) }));
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = getMatches().find((x) => x.id === Number(id));
  if (!m) notFound();
  return (
    <main className="px-5 py-10 md:px-8 lg:px-16 md:py-12 lg:py-24">
      <Link
        href="/"
        className="text-[11px] font-semibold uppercase tracking-widest text-cobalt hover:underline md:text-xs"
      >
        ← Back to schedule
      </Link>
      <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-6xl md:leading-[1]">
        {m.teams[0]} vs {m.teams[1]}
      </h1>
      <p className="mt-3 text-sm text-muted md:text-lg">
        {m.stage.name} · {m.stadium.name} · {m.stadium.city}, {m.stadium.metro.state}
      </p>
    </main>
  );
}
