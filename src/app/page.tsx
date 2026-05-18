import { Hero } from "@/components/Hero";
import { CityView } from "@/features/city/components/CityView";
import { MethodStrip } from "@/components/MethodStrip";
import { getMatches } from "@/lib/data";
import { metrosFromMatches } from "@/features/city/utils/metros";

export default function Home() {
  const matches = getMatches();
  const cities = metrosFromMatches(matches);
  return (
    <main className="w-full overflow-x-clip">
      <Hero matchCount={matches.length} cityCount={cities.length} />
      <CityView matches={matches} />
      <MethodStrip />
    </main>
  );
}
