import { describe, expect, it } from "vitest";
import { citiesFromMatches, cityBySlug, matchesForCity } from "@/lib/cities";
import type { Match } from "@/lib/data";
import { cityCodeFor } from "@/lib/city-abbreviations";

const m = (id: number, city: string, country: Match["country"], date = "2026-06-12"): Match => ({
  id,
  date,
  kickoffLocal: "12:00",
  tz: "America/Los_Angeles",
  hostCity: city,
  nearestMajorCity: city,
  state: "CA",
  country,
  stadium: "Test Stadium",
  teams: ["A", "B"],
  stage: "Group A",
  windows: { arrival: "09:00", gatesOpen: "10:00", end: "14:00", egressClear: "15:00" },
  capacity: 50_000,
  lat: 0,
  lng: 0,
  impactScore: 1,
  impactReason: "low",
  impactDetails: "Low impact",
});

describe("citiesFromMatches", () => {
  it("dedups by nearestMajorCity, counts matches, sorts alpha", () => {
    const cities = citiesFromMatches([
      m(1, "Toronto", "Canada"),
      m(2, "Atlanta", "USA"),
      m(3, "Toronto", "Canada"),
    ]);
    expect(cities.map((c) => c.name)).toEqual(["Atlanta", "Toronto"]);
    expect(cities.find((c) => c.name === "Toronto")?.matchCount).toBe(2);
    expect(cities.find((c) => c.name === "Toronto")?.airportCode).toBe(cityCodeFor("Toronto"));
  });

  it("looks up city by slug", () => {
    const all = [m(1, "Los Angeles", "USA"), m(2, "Mexico City", "Mexico")];
    expect(cityBySlug(all, "los-angeles")?.name).toBe("Los Angeles");
    expect(cityBySlug(all, "missing")).toBeUndefined();
  });

  it("filters and sorts matches for a city by date then kickoff", () => {
    const list = matchesForCity(
      [
        { ...m(1, "Atlanta", "USA", "2026-06-15"), kickoffLocal: "20:00" },
        { ...m(2, "Atlanta", "USA", "2026-06-15"), kickoffLocal: "12:00" },
        { ...m(3, "Boston", "USA", "2026-06-14") },
      ],
      "Atlanta",
    );
    expect(list.map((x) => x.id)).toEqual([2, 1]);
  });
});
