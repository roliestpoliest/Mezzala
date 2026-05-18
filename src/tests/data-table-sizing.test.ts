import { describe, it, expect } from "vitest";
import type { ColumnDef } from "@tanstack/react-table";
import { matchColumns } from "@/features/match/columns/matchColumns";
import { cityColumns } from "@/features/city/columns/cityColumns";

const TIER_BUDGET = { md: 704, xl: 1152 } as const;
const GAP = 0;

const TIER_ORDER: Record<"md" | "xl", number> = { md: 0, xl: 1 };

function trackForTier(
  width: { md: string; xl?: string } | undefined,
  tier: "md" | "xl",
): string {
  if (!width) return "minmax(0, 1fr)";
  if (tier === "xl") return width.xl ?? width.md;
  return width.md;
}

function parseMin(track: string): number {
  const t = track.trim();
  const fixedMatch = t.match(/^(\d+)px$/);
  if (fixedMatch) return Number(fixedMatch[1]);
  const mmMatch = t.match(/^minmax\(\s*([^,]+)\s*,/);
  if (mmMatch) {
    const v = mmMatch[1].trim();
    if (v.endsWith("fr") || v === "0") return 0;
    const pxMatch = v.match(/^(\d+)px$/);
    if (pxMatch) return Number(pxMatch[1]);
    return 0;
  }
  if (t.endsWith("fr")) return 0;
  return 0;
}

function minSum(cols: ColumnDef<unknown>[], tier: "md" | "xl") {
  const visible = cols.filter((c) => TIER_ORDER[c.meta?.showFrom ?? "md"] <= TIER_ORDER[tier]);
  const mins = visible.map((c) => parseMin(trackForTier(c.meta?.gridWidth, tier)));
  const sum = mins.reduce((a, b) => a + b, 0);
  return sum + GAP * Math.max(0, visible.length - 1);
}

describe("DataTable column sizing", () => {
  for (const tier of ["md", "xl"] as const) {
    it("matchColumns fit at tier " + tier, () => {
      expect(minSum(matchColumns as unknown as ColumnDef<unknown>[], tier)).toBeLessThanOrEqual(
        TIER_BUDGET[tier],
      );
    });
    it("cityColumns fit at tier " + tier, () => {
      expect(minSum(cityColumns as unknown as ColumnDef<unknown>[], tier)).toBeLessThanOrEqual(
        TIER_BUDGET[tier],
      );
    });
  }
});
