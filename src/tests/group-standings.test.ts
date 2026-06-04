// src/tests/group-standings.test.ts
import { describe, expect, it } from "vitest";
import { buildGroupStandings } from "@/features/bracket/utils/group-standings";
import { getMatches } from "@/lib/data";

describe("buildGroupStandings", () => {
  const matches = getMatches();
  const groups = buildGroupStandings(matches);

  it("returns 12 groups (A–L)", () => {
    expect(groups).toHaveLength(12);
  });

  it("first group is Group A", () => {
    expect(groups[0].name).toBe("Group A");
    expect(groups[0].slug).toBe("group-a");
  });

  it("last group is Group L", () => {
    expect(groups[11].name).toBe("Group L");
  });

  it("each group has 4 teams", () => {
    for (const g of groups) {
      expect(g.teams).toHaveLength(4);
    }
  });

  it("all stats start at zero", () => {
    for (const g of groups) {
      for (const row of g.teams) {
        expect(row.p).toBe(0);
        expect(row.w).toBe(0);
        expect(row.d).toBe(0);
        expect(row.l).toBe(0);
        expect(row.gd).toBe(0);
        expect(row.pts).toBe(0);
      }
    }
  });

  it("team names are non-empty strings", () => {
    for (const g of groups) {
      for (const row of g.teams) {
        expect(typeof row.team).toBe("string");
        expect(row.team.length).toBeGreaterThan(0);
      }
    }
  });
});
