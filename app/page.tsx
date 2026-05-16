import { Hero } from "@/components/Hero";
import { getMatches } from "@/lib/data";
import { metrosFromMatches } from "@/lib/metros";

export default function Home() {
  const matches = getMatches();
  const cities = metrosFromMatches(matches);
  return (
    <main className="w-full overflow-x-hidden">
      <Hero matchCount={matches.length} cityCount={cities.length} />
    </main>
  );
}
