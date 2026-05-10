import { describe, expect, it } from "vitest";
import { cityDetailRowsFromMatches } from "@/lib/cities";
import type { Match } from "@/lib/data";
import { cityCodeFor } from "@/lib/city-abbreviations";

const createMatch = (overrides: Partial<Match> = {}): Match => ({
  id: 1,
  date: "2026-06-12",
  kickoffLocal: "12:00",
  tz: "America/Los_Angeles",
  hostCity: "Los Angeles",
  nearestMajorCity: "Los Angeles",
  state: "CA",
  country: "USA",
  stadium: "SoFi",
  teams: ["USA", "Mexico"],
  stage: "Group A",
  windows: { arrival: "09:00", gatesOpen: "10:00", end: "14:00", egressClear: "15:00" },
  capacity: 70_000,
  lat: 34.0,
  lng: -118.0,
  impactScore: 1,
  impactReason: "low",
  impactDetails: "Low impact",
  ...overrides,
});

describe("cityDetailRowsFromMatches", () => {
  it("aggregates single match into city row", () => {
    const rows = cityDetailRowsFromMatches([createMatch()]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: "Los Angeles",
      airportCode: cityCodeFor("Los Angeles"),
      matchCount: 1,
      firstDate: "2026-06-12",
      lastDate: "2026-06-12",
      stadiums: ["SoFi"],
    });
  });

  it("groups multiple matches from same city", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ id: 1, stadium: "SoFi" }),
      createMatch({ id: 2, date: "2026-06-18", stadium: "SoFi" }),
      createMatch({ id: 3, date: "2026-07-10", stadium: "Dignity" }),
    ]);

    const la = rows.find((r) => r.name === "Los Angeles");
    expect(la?.matchCount).toBe(3);
    expect(la?.firstDate).toBe("2026-06-12");
    expect(la?.lastDate).toBe("2026-07-10");
  });

  it("deduplicates stadiums and sorts them", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ id: 1, stadium: "Yankee" }),
      createMatch({ id: 2, nearestMajorCity: "New York", hostCity: "New York", stadium: "MetLife" }),
      createMatch({ id: 3, nearestMajorCity: "New York", hostCity: "New York", stadium: "Yankee" }),
    ]);

    const ny = rows.find((r) => r.name === "New York");
    expect(ny?.stadiums).toEqual(["MetLife", "Yankee"]);
  });

  it("formats region as 'hostCity, state'", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ hostCity: "Arlington", state: "Texas" }),
      createMatch({
        id: 2,
        hostCity: "Atlanta",
        state: "Georgia",
        nearestMajorCity: "Atlanta",
      }),
    ]);

    const dallas = rows.find((r) => r.name === "Los Angeles");
    expect(dallas?.region).toBe("Arlington, Texas");

    const atlanta = rows.find((r) => r.name === "Atlanta");
    expect(atlanta?.region).toBe("Atlanta, Georgia");
  });

  it("sorts cities alphabetically", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ nearestMajorCity: "Seattle" }),
      createMatch({ id: 2, nearestMajorCity: "Atlanta" }),
      createMatch({ id: 3, nearestMajorCity: "Denver" }),
    ]);

    expect(rows.map((r) => r.name)).toEqual(["Atlanta", "Denver", "Seattle"]);
  });

  it("calculates correct date range for city", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ id: 1, date: "2026-06-15" }),
      createMatch({ id: 2, date: "2026-06-20" }),
      createMatch({ id: 3, date: "2026-06-10" }),
    ]);

    const la = rows[0];
    expect(la.firstDate).toBe("2026-06-10");
    expect(la.lastDate).toBe("2026-06-20");
  });

  it("handles multiple cities with different data", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({
        id: 1,
        nearestMajorCity: "Los Angeles",
        hostCity: "Los Angeles",
        state: "CA",
        stadium: "SoFi",
      }),
      createMatch({
        id: 2,
        nearestMajorCity: "New York",
        hostCity: "East Rutherford",
        state: "NJ",
        stadium: "MetLife",
      }),
    ]);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      name: "Los Angeles",
      airportCode: cityCodeFor("Los Angeles"),
      region: "Los Angeles, CA",
      stadiums: ["SoFi"],
    });
    expect(rows[1]).toMatchObject({
      name: "New York",
      region: "East Rutherford, NJ",
      stadiums: ["MetLife"],
    });
  });

  it("includes country from matches", () => {
    const rows = cityDetailRowsFromMatches([
      createMatch({ country: "Canada" }),
      createMatch({ id: 2, nearestMajorCity: "Mexico City", country: "Mexico" }),
    ]);

    const la = rows.find((r) => r.name === "Los Angeles");
    expect(la?.country).toBe("Canada");

    const mexico = rows.find((r) => r.name === "Mexico City");
    expect(mexico?.country).toBe("Mexico");
  });
});
