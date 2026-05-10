import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CityView } from "@/components/CityView";
import { CityViewSkeleton } from "@/components/CityViewSkeleton";
import { MethodStrip } from "@/components/MethodStrip";
import { getMatches } from "@/lib/data";
import { citiesFromMatches, cityBySlug, matchesForCity } from "@/lib/cities";

export function generateStaticParams() {
  return citiesFromMatches(getMatches()).map((c) => ({ slug: c.slug }));
}

export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = getMatches();
  const city = cityBySlug(all, slug);
  if (!city) notFound();
  const matches = matchesForCity(all, city.name);
  return (
    <main>
      <section className="border-b border-rule px-5 py-10 md:px-16 md:py-24">
        <Link
          href="/city"
          className="text-[11px] font-semibold uppercase tracking-widest text-cobalt hover:underline md:text-xs"
        >
          ← All cities
        </Link>
        <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-7xl md:leading-[0.95]">
          {city.name}
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.5] text-muted md:mt-6 md:text-lg md:leading-7">
          {matches.length} matches will impact traffic in {city.name}, {city.country} between
          June&nbsp;11 and July&nbsp;19, 2026.
        </p>
      </section>
      <Suspense fallback={<CityViewSkeleton rows={Math.min(matches.length, 8)} />}>
        <CityView matches={all} initialCity={city.name} showCityFilter={false} />
      </Suspense>
      <MethodStrip />
    </main>
  );
}
