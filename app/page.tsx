import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { MethodStrip } from "@/components/MethodStrip";
import { CityView } from "@/components/CityView";
import { CityViewSkeleton } from "@/components/CityViewSkeleton";
import { getMatches } from "@/lib/data";
import { citiesFromMatches } from "@/lib/cities";

export default function Home() {
  const matches = getMatches();
  const cities = citiesFromMatches(matches);
  return (
    <main>
      <Hero matchCount={matches.length} cityCount={cities.length} />
      <Suspense fallback={<CityViewSkeleton />}>
        <CityView matches={matches} />
      </Suspense>
      <MethodStrip />
    </main>
  );
}
