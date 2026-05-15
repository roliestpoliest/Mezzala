import type { Match, Metro } from "./data";

export type MetroSummary = {
  id: number;
  name: string;
  code: string;
  slug: string;
  country: string;
  state: string;
  matchCount: number;
};

export type MetroDetailRow = MetroSummary & {
  firstDate: string;
  lastDate: string;
  stadiums: string[];
};

function summary(metro: Metro, matchCount: number): MetroSummary {
  return {
    id: metro.id,
    name: metro.name,
    code: metro.code,
    slug: metro.slug,
    country: metro.country,
    state: metro.state,
    matchCount,
  };
}

export function metrosFromMatches(matches: Match[]): MetroSummary[] {
  const map = new Map<number, MetroSummary>();
  for (const m of matches) {
    const metro = m.stadium.metro;
    const existing = map.get(metro.id);
    if (existing) {
      existing.matchCount += 1;
    } else {
      map.set(metro.id, summary(metro, 1));
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function metroDetailRowsFromMatches(matches: Match[]): MetroDetailRow[] {
  const map = new Map<number, MetroDetailRow & { stadiumSet: Set<string> }>();

  for (const m of matches) {
    const metro = m.stadium.metro;
    const existing = map.get(metro.id);
    if (existing) {
      existing.matchCount += 1;
      if (m.date < existing.firstDate) existing.firstDate = m.date;
      if (m.date > existing.lastDate) existing.lastDate = m.date;
      existing.stadiumSet.add(m.stadium.name);
    } else {
      map.set(metro.id, {
        ...summary(metro, 1),
        firstDate: m.date,
        lastDate: m.date,
        stadiums: [m.stadium.name],
        stadiumSet: new Set([m.stadium.name]),
      });
    }
  }

  return [...map.values()]
    .map(({ stadiumSet, ...row }) => ({
      ...row,
      stadiums: [...stadiumSet].sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function metroBySlug(matches: Match[], slug: string): MetroSummary | undefined {
  return metrosFromMatches(matches).find((c) => c.slug === slug);
}

export function matchesForMetro(matches: Match[], metroName: string): Match[] {
  return matches
    .filter((m) => m.stadium.metro.name === metroName)
    .sort((a, b) => a.date.localeCompare(b.date) || a.kickoffLocal.localeCompare(b.kickoffLocal));
}

export function metroLabel(metro: { code: string; name: string }): string {
  return `${metro.code} ${metro.name}`;
}

export function matchLocationLabel(match: Match): string {
  return `${match.stadium.metro.code} ${match.stadium.city}, ${match.stadium.metro.state}`;
}
