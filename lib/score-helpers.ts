export type AccessInput = {
  nearestRailM: number;
  railLinesWithin1km: number;
};

const RAIL_BANDS: Array<{ maxM: number; base: number }> = [
  { maxM: 250, base: 0.65 },
  { maxM: 500, base: 0.75 },
  { maxM: 1000, base: 0.83 },
  { maxM: 2000, base: 0.9 },
  { maxM: Infinity, base: 0.95 },
];

export function carModeShare(a: AccessInput): number {
  const band = RAIL_BANDS.find((b) => a.nearestRailM <= b.maxM)!;
  const linesPenalty = Math.min(a.railLinesWithin1km, 3) * 0.033;
  return Math.max(0.55, Math.min(0.95, band.base - linesPenalty));
}
