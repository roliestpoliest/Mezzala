import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const TZ_BY_SUFFIX: Record<string, string> = {
  CST: "America/Mexico_City",
  ET: "America/New_York",
  PT: "America/Los_Angeles",
  CT: "America/Chicago",
  MT: "America/Denver",
  AT: "America/Halifax",
};

function splitTime(raw: string): { local: string; suffix: string } {
  const [local, suffix] = raw.trim().split(/\s+/);
  return { local, suffix };
}

function parseCsv(text: string): Record<string, string>[] {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  const cols = header.split(",");
  return rows.map((r) => {
    const values = r.split(",");
    const obj: Record<string, string> = {};
    cols.forEach((c, i) => (obj[c] = values[i]));
    return obj;
  });
}

const csvPath = resolve(process.cwd(), "world_cup_2026_schedule.csv");
const outPath = resolve(process.cwd(), "data/matches.json");

const rows = parseCsv(readFileSync(csvPath, "utf8"));

const matches = rows.map((r) => {
  const kickoff = splitTime(r.kickoff_local_time);
  const tz = TZ_BY_SUFFIX[kickoff.suffix];
  if (!tz) throw new Error(`Unknown TZ suffix "${kickoff.suffix}" for match ${r.match_number}`);
  return {
    id: Number(r.match_number),
    date: r.date,
    kickoffLocal: kickoff.local,
    tz,
    hostCity: r.host_city,
    nearestMajorCity: r.nearest_major_city,
    state: r.host_state,
    country: r.host_country === "USA" ? "USA" : r.host_country,
    stadium: r.stadium,
    teams: [r.team_1, r.team_2],
    stage: r.stage,
    windows: {
      arrival: splitTime(r.arrival_window_start).local,
      gatesOpen: splitTime(r.gates_open).local,
      end: splitTime(r.est_end_time).local,
      egressClear: splitTime(r.est_egress_clear).local,
    },
  };
});

writeFileSync(outPath, JSON.stringify(matches, null, 2) + "\n");
console.log(`wrote ${matches.length} matches → ${outPath}`);
