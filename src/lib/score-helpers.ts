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

export type HighwayInput = {
  nearestHighwayM: number;
  highwayCorridors: number;
};

export function dispersalFactor(h: HighwayInput): number {
  const distScore =
    h.nearestHighwayM <= 500
      ? 1.0
      : h.nearestHighwayM <= 1500
        ? 0.9
        : h.nearestHighwayM <= 5000
          ? 0.8
          : 0.6;
  const corridorScore =
    h.highwayCorridors === 0
      ? 0.6
      : h.highwayCorridors === 1
        ? 0.9
        : h.highwayCorridors === 2
          ? 1.3
          : 1.6;
  return Math.max(0.5, Math.min(2.0, distScore * corridorScore));
}

const AM_RUSH = { start: 7 * 60, end: 9 * 60 };
const PM_RUSH = { start: 16 * 60, end: 19 * 60 };

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((s) => parseInt(s, 10));
  return h * 60 + m;
}

function overlap(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

export function rushOverlapMinutes(kickoffLocal: string, egressLocal: string): number {
  const start = toMin(kickoffLocal);
  const end = toMin(egressLocal);
  if (end <= start) return 0;
  return (
    overlap(start, end, AM_RUSH.start, AM_RUSH.end) +
    overlap(start, end, PM_RUSH.start, PM_RUSH.end)
  );
}

export function dayMultiplier(isoDate: string): number {
  const d = new Date(isoDate + "T12:00:00Z").getUTCDay();
  if (d === 5) return 1.2; // Friday
  if (d === 0) return 0.95; // Sunday
  if (d === 6) return 1.0; // Saturday
  return 1.15; // Mon-Thu
}

const KNOCKOUT_HEAVY = new Set(["Semi-final", "Quarter-final"]);
const KNOCKOUT_LIGHT = new Set(["Round of 16", "Round of 32", "Third-place"]);

export function stageMultiplier(stage: string): number {
  if (stage === "Final") return 1.1;
  if (KNOCKOUT_HEAVY.has(stage)) return 1.05;
  if (KNOCKOUT_LIGHT.has(stage)) return 1.02;
  return 1.0;
}

export function loadFactorFor(stage: string): number {
  if (stage === "Final") return 1.0;
  if (KNOCKOUT_HEAVY.has(stage)) return 0.98;
  if (stage === "Third-place") return 0.88;
  if (KNOCKOUT_LIGHT.has(stage)) return 0.94;
  return 0.95; // group default
}
