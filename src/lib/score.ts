import {
  carModeShare,
  dispersalFactor,
  rushOverlapMinutes,
  dayMultiplier,
  stageMultiplier,
  loadFactorFor,
} from "./score-helpers";

export type ImpactBucket = 1 | 2 | 3;

export type ScoreInput = {
  capacity: number;
  stage: string;
  date: string;
  kickoffLocal: string;
  egressLocal: string;
  nearestRailM: number;
  railLinesWithin1km: number;
  nearestHighwayM: number;
  highwayCorridors: number;
};

export type ScoreResult = {
  raw: number; // estimated peak vehicles per hour (post-multipliers)
  reason: string;
  components: {
    attendees: number;
    carModeShare: number;
    dispersal: number;
    rushOverlapMin: number;
    dayMult: number;
    stageMult: number;
  };
};

const AVG_OCCUPANCY = 2.5;
const EGRESS_HOURS = 2.0;

export function rawScore(input: ScoreInput): ScoreResult {
  const lf = loadFactorFor(input.stage);
  const attendees = input.capacity * lf;
  const cms = carModeShare({
    nearestRailM: input.nearestRailM,
    railLinesWithin1km: input.railLinesWithin1km,
  });
  const disp = dispersalFactor({
    nearestHighwayM: input.nearestHighwayM,
    highwayCorridors: input.highwayCorridors,
  });
  const carTrips = (attendees * cms) / AVG_OCCUPANCY;
  const peakVehPerHr = carTrips / EGRESS_HOURS / disp;

  const overlapMin = rushOverlapMinutes(input.kickoffLocal, input.egressLocal);
  const rushMult = 1 + (overlapMin / 60) * 0.25;
  const dMult = dayMultiplier(input.date);
  const sMult = stageMultiplier(input.stage);

  const raw = peakVehPerHr * rushMult * dMult * sMult;

  const reasons: string[] = [
    `~${Math.round(peakVehPerHr / 100) * 100} veh/hr peak`,
    `${Math.round(cms * 100)}% car mode`,
  ];
  if (input.nearestRailM <= 1000) reasons.push(`${input.nearestRailM}m to rail`);
  if (overlapMin > 0) reasons.push(`${overlapMin}-min rush overlap`);
  if (dMult >= 1.15) reasons.push(dMult === 1.2 ? "Friday" : "weekday");
  if (sMult > 1.0) reasons.push(input.stage.toLowerCase());

  return {
    raw,
    reason: reasons.join(", "),
    components: {
      attendees,
      carModeShare: cms,
      dispersal: disp,
      rushOverlapMin: overlapMin,
      dayMult: dMult,
      stageMult: sMult,
    },
  };
}

export function bucketsFromRaws(raws: number[]): { p33: number; p66: number } {
  const sorted = [...raws].sort((a, b) => a - b);
  const pick = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  return { p33: pick(0.33), p66: pick(0.66) };
}

export function bucketFor(raw: number, p33: number, p66: number): ImpactBucket {
  if (raw >= p66) return 3;
  if (raw >= p33) return 2;
  return 1;
}

export function score(
  input: ScoreInput,
  thresholds: { p33: number; p66: number },
): ScoreResult & { score: ImpactBucket } {
  const r = rawScore(input);
  return { ...r, score: bucketFor(r.raw, thresholds.p33, thresholds.p66) };
}
