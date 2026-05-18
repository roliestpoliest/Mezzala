import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

type CsvRow = {
  match_id: string;
  date: string;
  day_of_week: string;
  kickoff_local_time: string;
  city: string;
  metro: string;
  state: string;
  country: string;
  stadium: string;
  team_1: string;
  team_2: string;
  stage: string;
  arrival_window_start: string;
  gates_open: string;
  est_end_time: string;
  est_egress_clear: string;
};

type MetroFacts = Record<string, { code: string; timezone: string }>;
type StadiumFacts = Record<
  string,
  {
    capacity: number;
    coordinates: { lat: number; lng: number };
    accessibility: {
      nearestRailM: number;
      railLinesWithin1km: number;
      nearestHighwayM: number;
      highwayCorridors: number;
    };
  }
>;

const STAGE_ORDER = [
  "Group A", "Group B", "Group C", "Group D",
  "Group E", "Group F", "Group G", "Group H",
  "Group I", "Group J", "Group K", "Group L",
  "Round of 32", "Round of 16", "Quarter-final", "Semi-final",
  "Third-place", "Final",
];

function toSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseCsv(text: string): CsvRow[] {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  const cols = header.split(",");
  return rows.map((line) => {
    const values = line.split(",");
    const obj = {} as Record<string, string>;
    cols.forEach((c, i) => (obj[c] = values[i]));
    return obj as CsvRow;
  });
}

function stripTz(raw: string): string {
  return raw.trim().split(/\s+/)[0];
}

const root = process.cwd();
const csvPath = resolve(root, "world_cup_2026_schedule.csv");
const metroFactsPath = resolve(root, "data/seeds/metro-facts.json");
const stadiumFactsPath = resolve(root, "data/seeds/stadium-facts.json");

const metrosOut = resolve(root, "data/metros.json");
const stadiumsOut = resolve(root, "data/stadiums.json");
const stagesOut = resolve(root, "data/stages.json");
const matchesOut = resolve(root, "data/matches.json");

const rows = parseCsv(readFileSync(csvPath, "utf8"));
const metroFacts = JSON.parse(readFileSync(metroFactsPath, "utf8")) as MetroFacts;
const stadiumFacts = JSON.parse(readFileSync(stadiumFactsPath, "utf8")) as StadiumFacts;

// --- Metros ---
const metroByName = new Map<string, {
  id: number;
  name: string;
  slug: string;
  code: string;
  country: "USA" | "Canada" | "Mexico";
  state: string;
  timezone: string;
}>();

for (const r of rows) {
  const existing = metroByName.get(r.metro);
  if (existing) {
    if (existing.state !== r.state) {
      throw new Error(`Metro "${r.metro}" has conflicting states: "${existing.state}" vs "${r.state}"`);
    }
    if (existing.country !== r.country) {
      throw new Error(`Metro "${r.metro}" has conflicting countries: "${existing.country}" vs "${r.country}"`);
    }
    continue;
  }
  const facts = metroFacts[r.metro];
  if (!facts) throw new Error(`metro-facts.json missing entry for metro "${r.metro}"`);
  if (!["USA", "Canada", "Mexico"].includes(r.country)) {
    throw new Error(`Unknown country "${r.country}" for metro "${r.metro}"`);
  }
  metroByName.set(r.metro, {
    id: metroByName.size + 1,
    name: r.metro,
    slug: toSlug(r.metro),
    code: facts.code,
    country: r.country as "USA" | "Canada" | "Mexico",
    state: r.state,
    timezone: facts.timezone,
  });
}

const metros = [...metroByName.values()].sort((a, b) => a.id - b.id);

// --- Stadiums ---
const stadiumByName = new Map<string, {
  id: number;
  name: string;
  slug: string;
  metroId: number;
  city: string;
  capacity: number;
  coordinates: { lat: number; lng: number };
  accessibility: StadiumFacts[string]["accessibility"];
}>();

for (const r of rows) {
  if (stadiumByName.has(r.stadium)) {
    const existing = stadiumByName.get(r.stadium)!;
    if (existing.city !== r.city) {
      throw new Error(`Stadium "${r.stadium}" has conflicting city: "${existing.city}" vs "${r.city}"`);
    }
    continue;
  }
  const facts = stadiumFacts[r.stadium];
  if (!facts) throw new Error(`stadium-facts.json missing entry for stadium "${r.stadium}"`);
  const metro = metroByName.get(r.metro);
  if (!metro) throw new Error(`Metro "${r.metro}" not found while building stadium "${r.stadium}"`);
  stadiumByName.set(r.stadium, {
    id: stadiumByName.size + 1,
    name: r.stadium,
    slug: toSlug(r.stadium),
    metroId: metro.id,
    city: r.city,
    capacity: facts.capacity,
    coordinates: facts.coordinates,
    accessibility: facts.accessibility,
  });
}

const stadiums = [...stadiumByName.values()].sort((a, b) => a.id - b.id);

// --- Stages ---
const stageNamesSeen = new Set<string>(rows.map((r) => r.stage));
for (const s of stageNamesSeen) {
  if (!STAGE_ORDER.includes(s)) {
    throw new Error(`Unknown stage "${s}" — not in STAGE_ORDER list`);
  }
}

const stages = STAGE_ORDER
  .filter((name) => stageNamesSeen.has(name))
  .map((name, i) => ({
    id: i + 1,
    name,
    slug: toSlug(name),
  }));

const stageByName = new Map(stages.map((s) => [s.name, s]));

// --- Matches ---
const matches = rows.map((r) => {
  const stadium = stadiumByName.get(r.stadium);
  if (!stadium) throw new Error(`Stadium "${r.stadium}" not found for match ${r.match_id}`);
  const stage = stageByName.get(r.stage);
  if (!stage) throw new Error(`Stage "${r.stage}" not found for match ${r.match_id}`);
  return {
    id: Number(r.match_id),
    date: r.date,
    kickoffLocal: stripTz(r.kickoff_local_time),
    stadiumId: stadium.id,
    stageId: stage.id,
    teams: [r.team_1, r.team_2],
    windows: {
      arrival: stripTz(r.arrival_window_start),
      gatesOpen: stripTz(r.gates_open),
      end: stripTz(r.est_end_time),
      egressClear: stripTz(r.est_egress_clear),
    },
  };
});

// --- Write ---
writeFileSync(metrosOut, JSON.stringify(metros, null, 2) + "\n");
writeFileSync(stadiumsOut, JSON.stringify(stadiums, null, 2) + "\n");
writeFileSync(stagesOut, JSON.stringify(stages, null, 2) + "\n");
writeFileSync(matchesOut, JSON.stringify(matches, null, 2) + "\n");

console.log(`wrote ${metros.length} metros → ${metrosOut}`);
console.log(`wrote ${stadiums.length} stadiums → ${stadiumsOut}`);
console.log(`wrote ${stages.length} stages → ${stagesOut}`);
console.log(`wrote ${matches.length} matches → ${matchesOut}`);
