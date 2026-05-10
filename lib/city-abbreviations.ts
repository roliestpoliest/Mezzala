const CITY_CODES = {
  "Mexico City": "CDMX",
  Guadalajara: "GDL",
  Toronto: "TO",
  "Los Angeles": "LA",
  "San Francisco": "SF",
  "New York City/Jersey City": "NYC",
  Boston: "BOS",
  Houston: "HOU",
  Dallas: "DFW",
  Denver: "DEN",
  "New York": "NYC",
  Philadelphia: "PHL",
  Monterrey: "MTY",
  Atlanta: "ATL",
  Seattle: "SEA",
  Miami: "MIA",
  Vancouver: "VAN",
  "Kansas City": "KC",
} as const;

export function cityCodeFor(city: string): string {
  const code = CITY_CODES[city as keyof typeof CITY_CODES];
  if (!code) throw new Error(`Missing city code for city: ${city}`);
  return code;
}

export function cityLabel(city: string): string {
  return `${cityCodeFor(city)} ${city}`;
}

export function matchLocationLabel(match: {
  nearestMajorCity: string;
  hostCity: string;
  state: string;
}): string {
  return `${cityCodeFor(match.nearestMajorCity)} ${match.hostCity}, ${match.state}`;
}
