import { describe, expect, it } from "vitest";
import {
  carModeShare,
  dispersalFactor,
  rushOverlapMinutes,
  dayMultiplier,
  stageMultiplier,
  loadFactorFor,
} from "@/lib/score-helpers";

describe("carModeShare", () => {
  it("very close rail with multiple lines pushes share toward floor", () => {
    expect(carModeShare({ nearestRailM: 150, railLinesWithin1km: 3 })).toBeCloseTo(0.55, 2);
  });
  it("no rail nearby caps share at 0.95", () => {
    expect(carModeShare({ nearestRailM: 9000, railLinesWithin1km: 0 })).toBe(0.95);
  });
  it("walkable single line lands mid-band", () => {
    const v = carModeShare({ nearestRailM: 400, railLinesWithin1km: 1 });
    expect(v).toBeGreaterThan(0.7);
    expect(v).toBeLessThan(0.9);
  });
});

describe("dispersalFactor", () => {
  it("multiple close corridors disperse well (>=1.5)", () => {
    expect(dispersalFactor({ nearestHighwayM: 400, highwayCorridors: 3 })).toBeGreaterThanOrEqual(
      1.5,
    );
  });
  it("no highway nearby chokes (<=0.7)", () => {
    expect(dispersalFactor({ nearestHighwayM: 9000, highwayCorridors: 0 })).toBeLessThanOrEqual(
      0.7,
    );
  });
  it("single distant corridor sits below 1", () => {
    const v = dispersalFactor({ nearestHighwayM: 3000, highwayCorridors: 1 });
    expect(v).toBeGreaterThan(0.7);
    expect(v).toBeLessThan(1.0);
  });
});

describe("rushOverlapMinutes", () => {
  it("no overlap returns 0", () => {
    expect(rushOverlapMinutes("21:00", "23:00")).toBe(0);
  });
  it("partial PM rush overlap", () => {
    expect(rushOverlapMinutes("17:30", "19:30")).toBe(90);
  });
  it("kickoff inside AM rush counts that window", () => {
    expect(rushOverlapMinutes("08:00", "10:30")).toBe(60);
  });
  it("egress crossing midnight is clamped to 0", () => {
    expect(rushOverlapMinutes("22:00", "01:00")).toBe(0);
  });
});

describe("dayMultiplier", () => {
  it("Friday is highest", () => {
    expect(dayMultiplier("2026-06-12")).toBe(1.2);
  });
  it("Sunday is lowest", () => {
    expect(dayMultiplier("2026-06-14")).toBe(0.95);
  });
  it("Mon-Thu is 1.15", () => {
    expect(dayMultiplier("2026-06-11")).toBe(1.15);
  });
});

describe("stageMultiplier", () => {
  it("Final highest", () => {
    expect(stageMultiplier("Final")).toBe(1.1);
  });
  it("Group baseline", () => {
    expect(stageMultiplier("Group A")).toBe(1.0);
  });
});

describe("loadFactorFor", () => {
  it("Final = 1.0", () => {
    expect(loadFactorFor("Final")).toBe(1.0);
  });
  it("Group host = 0.95", () => {
    expect(loadFactorFor("Group A")).toBe(0.95);
  });
  it("Third-place is lowest knockout draw", () => {
    expect(loadFactorFor("Third-place")).toBeLessThan(loadFactorFor("Round of 32"));
  });
});

describe("stageMultiplier Third-place", () => {
  it("Third-place tracks light knockout", () => {
    expect(stageMultiplier("Third-place")).toBe(1.02);
  });
});
