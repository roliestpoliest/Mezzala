import { describe, expect, it } from "vitest";
import {
  metrosFromMatches,
  metroBySlug,
  matchesForMetro,
  metroDetailRowsFromMatches,
} from "@/features/city/utils/metros";
import type { Match, Metro, Stadium, Stage } from "@/lib/data";

function makeMetro(id: number, name: string, country: Metro["country"], state: string): Metro {
  return {
    id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    code: name.slice(0, 3).toUpperCase(),
    country,
    state,
    timezone: "America/Los_Angeles",
  };
}

function makeStadium(id: number, name: string, metro: Metro, city: string): Stadium {
  return {
    id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    metroId: metro.id,
    city,
    capacity: 50_000,
    coordinates: { lat: 0, lng: 0 },
    accessibility: { nearestRailM: 1000, railLinesWithin1km: 1, nearestHighwayM: 1000, highwayCorridors: 1 },
    metro,
  };
}

const stage: Stage = { id: 1, name: "Group A", slug: "group-a", code: "GA", type: "Group" };

function makeMatch(
  id: number,
  stadium: Stadium,
  date = "2026-06-12",
  kickoffLocal = "12:00",
): Match {
  return {
    id,
    date,
    kickoffLocal,
    stadiumId: stadium.id,
    stageId: stage.id,
    teams: ["A", "B"],
    windows: { arrival: "09:00", gatesOpen: "10:00", end: "14:00", egressClear: "15:00" },
    stadium,
    stage,
    impactScore: 1,
    impactReason: "low",
    impactDetails: "Low impact",
  };
}

const toronto = makeMetro(1, "Toronto", "Canada", "Ontario");
const atlanta = makeMetro(2, "Atlanta", "USA", "Georgia");
const la = makeMetro(3, "Los Angeles", "USA", "California");
const nyc = makeMetro(4, "New York City/Jersey City", "USA", "New Jersey");
const boston = makeMetro(5, "Boston", "USA", "Massachusetts");

const torontoStadium = makeStadium(1, "BMO Field", toronto, "Toronto");
const atlantaStadium = makeStadium(2, "Mercedes-Benz Stadium", atlanta, "Atlanta");
const laStadium = makeStadium(3, "SoFi Stadium", la, "Inglewood");
const nyStadium = makeStadium(4, "MetLife Stadium", nyc, "East Rutherford");
const bostonStadium = makeStadium(5, "Gillette Stadium", boston, "Foxborough");

describe("metrosFromMatches", () => {
  it("dedups by metro, counts matches, sorts alpha", () => {
    const cities = metrosFromMatches([
      makeMatch(1, torontoStadium),
      makeMatch(2, atlantaStadium),
      makeMatch(3, torontoStadium),
    ]);
    expect(cities.map((c) => c.name)).toEqual(["Atlanta", "Toronto"]);
    expect(cities.find((c) => c.name === "Toronto")?.matchCount).toBe(2);
    expect(cities.find((c) => c.name === "Toronto")?.code).toBe("TOR");
  });

  it("looks up metro by slug", () => {
    const all = [makeMatch(1, laStadium), makeMatch(2, atlantaStadium)];
    expect(metroBySlug(all, "los-angeles")?.name).toBe("Los Angeles");
    expect(metroBySlug(all, "missing")).toBeUndefined();
  });

  it("filters and sorts matches for a metro by date then kickoff", () => {
    const list = matchesForMetro(
      [
        makeMatch(1, atlantaStadium, "2026-06-15", "20:00"),
        makeMatch(2, atlantaStadium, "2026-06-15", "12:00"),
        makeMatch(3, bostonStadium, "2026-06-14"),
      ],
      "Atlanta",
    );
    expect(list.map((x) => x.id)).toEqual([2, 1]);
  });
});

describe("metroDetailRowsFromMatches", () => {
  it("aggregates matches into metro row with date range and stadiums", () => {
    const rows = metroDetailRowsFromMatches([
      makeMatch(1, laStadium, "2026-06-15"),
      makeMatch(2, laStadium, "2026-06-20"),
      makeMatch(3, laStadium, "2026-06-10"),
    ]);
    const row = rows[0];
    expect(row.name).toBe("Los Angeles");
    expect(row.matchCount).toBe(3);
    expect(row.firstDate).toBe("2026-06-10");
    expect(row.lastDate).toBe("2026-06-20");
    expect(row.stadiums).toEqual(["SoFi Stadium"]);
  });

  it("dedups and sorts stadiums within metro", () => {
    const yankee = makeStadium(99, "Yankee Stadium", nyc, "New York");
    const rows = metroDetailRowsFromMatches([
      makeMatch(1, nyStadium),
      makeMatch(2, yankee),
      makeMatch(3, nyStadium),
    ]);
    expect(rows[0].stadiums).toEqual(["MetLife Stadium", "Yankee Stadium"]);
  });

  it("sorts metros alphabetically", () => {
    const seattle = makeMetro(6, "Seattle", "USA", "Washington");
    const seattleStadium = makeStadium(6, "Lumen Field", seattle, "Seattle");
    const denver = makeMetro(7, "Denver", "USA", "Colorado");
    const denverStadium = makeStadium(7, "Empower Field", denver, "Denver");
    const rows = metroDetailRowsFromMatches([
      makeMatch(1, seattleStadium),
      makeMatch(2, atlantaStadium),
      makeMatch(3, denverStadium),
    ]);
    expect(rows.map((r) => r.name)).toEqual(["Atlanta", "Denver", "Seattle"]);
  });
});
