import type { Match } from "./data";
import { cityCodeFor } from "./city-abbreviations";
import { toSlug } from "./slug";

export type CitySummary = {
  name: string;
  airportCode: string;
  slug: string;
  country: string;
  matchCount: number;
};

export type CityDetailRow = CitySummary & {
  region: string;
  firstDate: string;
  lastDate: string;
  stadiums: string[];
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
        airportCode: cityCodeFor(key),
        slug: toSlug(key),
        country: m.country,
        matchCount: 1,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function cityDetailRowsFromMatches(matches: Match[]): CityDetailRow[] {
  const map = new Map<
    string,
    CityDetailRow & { stadiumSet: Set<string> }
  >();

  for (const m of matches) {
    const key = m.nearestMajorCity;
    const existing = map.get(key);
    if (existing) {
      existing.matchCount += 1;
      if (m.date < existing.firstDate) existing.firstDate = m.date;
      if (m.date > existing.lastDate) existing.lastDate = m.date;
      existing.stadiumSet.add(m.stadium);
    } else {
      map.set(key, {
        name: key,
        airportCode: cityCodeFor(key),
        slug: toSlug(key),
        country: m.country,
        matchCount: 1,
        region: `${m.hostCity}, ${m.state}`,
        firstDate: m.date,
        lastDate: m.date,
        stadiums: [m.stadium],
        stadiumSet: new Set([m.stadium]),
      });
    }
  }

  return [...map.values()]
    .map(({ stadiumSet, ...city }) => ({
      ...city,
      stadiums: [...stadiumSet].sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function cityBySlug(matches: Match[], slug: string): CitySummary | undefined {
  return citiesFromMatches(matches).find((c) => c.slug === slug);
}

export function matchesForCity(matches: Match[], city: string): Match[] {
  return matches
    .filter((m) => m.nearestMajorCity === city)
    .sort((a, b) => a.date.localeCompare(b.date) || a.kickoffLocal.localeCompare(b.kickoffLocal));
}
