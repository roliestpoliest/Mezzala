import { describe, expect, it } from "vitest";
import { formatSeed } from "@/features/bracket/utils/seed-label";

describe("formatSeed", () => {
  it("abbreviates group winners and runners-up", () => {
    expect(formatSeed("Winner Group E")).toEqual({ label: "W. Group E", isTbd: false });
    expect(formatSeed("Runner-up Group A")).toEqual({ label: "R. Group A", isTbd: false });
  });

  it("collapses 3rd-best seeds to a short label", () => {
    expect(formatSeed("3rd Best A/B/C/D/F")).toEqual({ label: "3rd Best", isTbd: false });
  });

  it("marks match-progression seeds as TBD", () => {
    expect(formatSeed("Winner Match 74")).toEqual({ label: "TBD", isTbd: true });
    expect(formatSeed("Loser Match 101")).toEqual({ label: "TBD", isTbd: true });
  });

  it("passes a resolved real team name through unchanged", () => {
    expect(formatSeed("Brazil")).toEqual({ label: "Brazil", isTbd: false });
  });
});
