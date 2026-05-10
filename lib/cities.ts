import type { Match } from "./data";
import { toSlug } from "./slug";

export type CitySummary = {
  name: string;
  slug: string;
  country: string;
  matchCount: number;
};

export function citiesFromMatches(matches: Match[]): CitySummary[] {
  const map = new Map<string, CitySummary>();
  for (const m of matches) {
    const key = m.nearestMajorCity;
    const existing = map.get(key);
    if (existing) {
      existing.matchCount += 1;
    } else {
      map.set(key, {
        name: key,
        slug: toSlug(key),
        country: m.country,
        matchCount: 1,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function cityBySlug(matches: Match[], slug: string): CitySummary | undefined {
  return citiesFromMatches(matches).find((c) => c.slug === slug);
}

export function matchesForCity(matches: Match[], city: string): Match[] {
  return matches
    .filter((m) => m.nearestMajorCity === city)
    .sort((a, b) => a.date.localeCompare(b.date) || a.kickoffLocal.localeCompare(b.kickoffLocal));
}
