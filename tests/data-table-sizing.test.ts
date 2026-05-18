import { describe, it, expect } from "vitest";
import type { ColumnDef } from "@tanstack/react-table";
import { matchColumns } from "@/components/DataView/columns/matchColumns";
import { cityColumns } from "@/components/DataView/columns/cityColumns";

const TIER_BUDGET = { md: 704, lg: 896, xl: 1152 } as const;
const GAP = 0;

const TIER_ORDER: Record<"md" | "lg" | "xl", number> = { md: 0, lg: 1, xl: 2 };

function trackForTier(
  width: { md: string; lg?: string; xl?: string } | undefined,
  tier: "md" | "lg" | "xl",
): string {
  if (!width) return "minmax(0, 1fr)";
  if (tier === "xl") return width.xl ?? width.lg ?? width.md;
  if (tier === "lg") return width.lg ?? width.md;
  return width.md;
}

function parseMin(track: string): number {
  const t = track.trim();
  const fixed = /^(\d+)px$/.exec(t);
  if (fixed) return Number(fixed[1]);
  const mm = /^minmax\(\s*([^,]+)\s*,/.exec(t);
  if (mm) {
    const v = mm[1].trim();
    if (v.endsWith("fr") || v === "0") return 0;
    const px = /^(\d+)px$/.exec(v);
    if (px) return Number(px[1]);
    return 0;
  }
  if (t.endsWith("fr")) return 0;
  return 0;
}

function minSum(cols: ColumnDef<unknown>[], tier: "md" | "lg" | "xl") {
  const visible = cols.filter((c) => TIER_ORDER[c.meta?.showFrom ?? "md"] <= TIER_ORDER[tier]);
  const mins = visible.map((c) => parseMin(trackForTier(c.meta?.gridWidth, tier)));
  const sum = mins.reduce((a, b) => a + b, 0);
  return sum + GAP * Math.max(0, visible.length - 1);
}

describe("DataTable column sizing", () => {
  for (const tier of ["md", "lg", "xl"] as const) {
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
