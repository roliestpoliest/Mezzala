import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { CityView } from "@/components/CityView";
import { CityViewSkeleton } from "@/components/CityViewSkeleton";
import { getMatches } from "@/lib/data";
import { metrosFromMatches } from "@/lib/metros";

export default function Home() {
  const matches = getMatches();
  const cities = metrosFromMatches(matches);
  return (
    <main className="w-full overflow-x-hidden">
      <Hero matchCount={matches.length} cityCount={cities.length} />
      <Suspense fallback={<CityViewSkeleton />}>
        <CityView matches={matches} />
      </Suspense>
    </main>
  );
}
