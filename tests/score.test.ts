import { describe, expect, it } from "vitest";
import { score } from "@/lib/score";

describe("score", () => {
  it("low: small stadium, weekend group, midday", () => {
    const r = score({
      capacity: 28_000,
      stage: "Group A",
      date: "2026-06-13", // Saturday
      kickoffLocal: "12:00",
      egressLocal: "15:00",
    });
    expect(r.score).toBe(1);
  });

  it("medium: 50k+ stadium, weekday rush, group", () => {
    const r = score({
      capacity: 65_000,
      stage: "Group A",
      date: "2026-06-12", // Friday
      kickoffLocal: "18:00",
      egressLocal: "21:00",
    });
    expect(r.score).toBe(2);
  });

  it("high: 70k+ stadium, knockout, weekday rush", () => {
    const r = score({
      capacity: 80_000,
      stage: "Quarter-final",
      date: "2026-07-02", // Thursday
      kickoffLocal: "17:00",
      egressLocal: "20:00",
    });
    expect(r.score).toBe(3);
    expect(r.reason).toContain("80k stadium");
    expect(r.reason).toContain("rush-hour overlap");
  });

  it("final always weighs heavily", () => {
    const r = score({
      capacity: 82_500,
      stage: "Final",
      date: "2026-07-19", // Sunday
      kickoffLocal: "15:00",
      egressLocal: "18:00",
    });
    expect(r.score).toBe(3);
  });
});
