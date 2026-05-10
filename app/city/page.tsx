import { CityDirectory } from "@/components/CityDirectory";
import { getMatches } from "@/lib/data";

export const metadata = {
  title: "Cities — Midfielders",
  description: "Browse World Cup 2026 matches by host city.",
};

export default function CitiesPage() {
  const matches = getMatches();
  return (
    <main>
      <CityDirectory matches={matches} />
    </main>
  );
}
