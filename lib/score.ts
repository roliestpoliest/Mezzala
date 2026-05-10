export type ImpactBucket = 1 | 2 | 3;

export type ScoreInput = {
  capacity: number;
  stage: string;
  date: string;
  kickoffLocal: string;
  egressLocal: string;
};

export type ScoreResult = {
  score: ImpactBucket;
  raw: number;
  reason: string;
};

const KNOCKOUT_HEAVY = ["Final", "Semi-final", "Quarter-final"];
const KNOCKOUT_LIGHT = ["Round of 32", "Round of 16"];

function capacityWeight(c: number): number {
  if (c >= 70_000) return 3;
  if (c >= 50_000) return 2;
  if (c >= 30_000) return 1;
  return 0;
}

function stageWeight(stage: string): number {
  if (stage === "Final") return 3;
  if (KNOCKOUT_HEAVY.includes(stage)) return 2;
  if (KNOCKOUT_LIGHT.includes(stage)) return 1;
  return 0;
}

function dayWeight(date: string): number {
  const day = new Date(date + "T12:00:00Z").getUTCDay();
  return day === 0 || day === 6 ? 0 : 1;
}

function hourWeight(kickoff: string, egress: string): number {
  const inRush = (h: number) => (h >= 7 && h < 9) || (h >= 16 && h < 19);
  const k = parseInt(kickoff.split(":")[0], 10);
  const e = parseInt(egress.split(":")[0], 10);
  return inRush(k) || inRush(e) ? 1 : 0;
}

function bucket(raw: number): ImpactBucket {
  if (raw >= 6) return 3;
  if (raw >= 3) return 2;
  return 1;
}

export function score(input: ScoreInput): ScoreResult {
  const cw = capacityWeight(input.capacity);
  const sw = stageWeight(input.stage);
  const dw = dayWeight(input.date);
  const hw = hourWeight(input.kickoffLocal, input.egressLocal);
  const raw = cw + sw + dw + hw;

  const reasons: string[] = [];
  if (cw >= 2) reasons.push(`${Math.round(input.capacity / 1000)}k stadium`);
  if (sw >= 1) reasons.push(input.stage.toLowerCase());
  if (dw === 1) reasons.push("weekday");
  if (hw === 1) reasons.push("rush-hour overlap");

  return {
    score: bucket(raw),
    raw,
    reason: reasons.length ? reasons.join(", ") : "low traffic profile",
  };
}
