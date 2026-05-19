import { CityDirectory } from "@/features/city/components/CityDirectory";
import { getMatches } from "@/lib/data";

export const metadata = {
  title: "Cities — Mezzala",
  description: "Browse World Cup 2026 matches by host city.",
};

export default function CitiesPage() {
  const matches = getMatches();
  return (
    <main className="mx-auto w-full max-w-cap overflow-x-clip">
      <section className="border-b border-rule px-5 py-10 md:px-8 md:py-12 xl:px-16 xl:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-cobalt md:text-xs">
          Host cities
        </p>
        <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-4 md:text-7xl md:leading-[0.95]">
          Browse every host city.
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.5] text-muted md:mt-6 md:text-lg md:leading-7">
          {matches.length} matches across the World Cup 2026 host cities. Pick one to see
          stadium-specific traffic impact.
        </p>
      </section>
      <CityDirectory matches={matches} />
    </main>
  );
}
