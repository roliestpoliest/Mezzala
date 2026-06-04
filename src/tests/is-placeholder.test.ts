// src/tests/is-placeholder.test.ts
import { describe, expect, it } from "vitest";
import { isPlaceholder } from "@/lib/utils";

describe("isPlaceholder", () => {
  it.each([
    "Winner Group A",
    "Runner-up Group B",
    "3rd Best A/B/C/D/F",
    "Loser Match 89",
  ])("returns true for '%s'", (team) => {
    expect(isPlaceholder(team)).toBe(true);
  });

  it.each(["Brazil", "Germany", "USA", ""])(
    "returns false for '%s'",
    (team) => {
      expect(isPlaceholder(team)).toBe(false);
    },
  );
});
