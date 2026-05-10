import { describe, expect, it } from "vitest";
import { carModeShare } from "@/lib/score-helpers";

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
