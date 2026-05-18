import { describe, expect, it } from "vitest";
import { rawScore, bucketsFromRaws, bucketFor, score } from "@/lib/score";

const baseAccess = {
  nearestRailM: 1500,
  railLinesWithin1km: 0,
  nearestHighwayM: 1000,
  highwayCorridors: 2,
};

describe("rawScore", () => {
  it("transit-rich venue scores below otherwise-equal car-only venue", () => {
    const transit = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      nearestRailM: 200,
      railLinesWithin1km: 3,
      nearestHighwayM: 500,
      highwayCorridors: 2,
    });
    const carOnly = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      nearestRailM: 9000,
      railLinesWithin1km: 0,
      nearestHighwayM: 500,
      highwayCorridors: 2,
    });
    expect(transit.raw).toBeLessThan(carOnly.raw);
  });

  it("Final outweighs group when all else equal", () => {
    const final = rawScore({
      capacity: 80_000,
      stage: "Final",
      date: "2026-07-19",
      kickoffLocal: "15:00",
      egressLocal: "18:00",
      ...baseAccess,
    });
    const group = rawScore({
      capacity: 80_000,
      stage: "Group A",
      date: "2026-07-19",
      kickoffLocal: "15:00",
      egressLocal: "18:00",
      ...baseAccess,
    });
    expect(final.raw).toBeGreaterThan(group.raw);
  });

  it("Friday PM rush exceeds Sunday matinee at same venue", () => {
    const fri = rawScore({
      capacity: 65_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      ...baseAccess,
    });
    const sun = rawScore({
      capacity: 65_000,
      stage: "Group A",
      date: "2026-06-14",
      kickoffLocal: "13:00",
      egressLocal: "16:00",
      ...baseAccess,
    });
    expect(fri.raw).toBeGreaterThan(sun.raw);
  });

  it("reason mentions car mode percentage", () => {
    const r = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      ...baseAccess,
    });
    expect(r.reason).toMatch(/% car mode/);
  });
});

describe("bucketsFromRaws + bucketFor", () => {
  it("splits roughly into thirds across a uniform corpus", () => {
    const raws = Array.from({ length: 99 }, (_, i) => i + 1);
    const t = bucketsFromRaws(raws);
    expect(bucketFor(10, t.p33, t.p66)).toBe(1);
    expect(bucketFor(50, t.p33, t.p66)).toBe(2);
    expect(bucketFor(90, t.p33, t.p66)).toBe(3);
  });
});

describe("score wrapper", () => {
  it("returns combined raw + bucket", () => {
    const r = score(
      {
        capacity: 80_000,
        stage: "Final",
        date: "2026-07-19",
        kickoffLocal: "17:00",
        egressLocal: "20:00",
        ...baseAccess,
      },
      { p33: 1000, p66: 5000 },
    );
    expect(r.score).toBe(3);
    expect(r.raw).toBeGreaterThan(0);
  });
});
