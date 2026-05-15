import { z } from "zod";
import metrosJson from "@/data/metros.json";
import stadiumsJson from "@/data/stadiums.json";
import stagesJson from "@/data/stages.json";
import matchesJson from "@/data/matches.json";
import { rawScore, bucketsFromRaws, bucketFor, type ImpactBucket } from "./score";

const MetroSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  code: z.string(),
  country: z.enum(["USA", "Canada", "Mexico"]),
  state: z.string(),
  timezone: z.string(),
});

const StadiumSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  metroId: z.number().int().positive(),
  city: z.string(),
  capacity: z.number().int().positive(),
  coordinates: z.object({ lat: z.number(), lng: z.number() }),
  accessibility: z.object({
    nearestRailM: z.number().nonnegative(),
    railLinesWithin1km: z.number().int().nonnegative(),
    nearestHighwayM: z.number().nonnegative(),
    highwayCorridors: z.number().int().nonnegative(),
  }),
});

const StageSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
});

const MatchInputSchema = z.object({
  id: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kickoffLocal: z.string(),
  stadiumId: z.number().int().positive(),
  stageId: z.number().int().positive(),
  teams: z.tuple([z.string(), z.string()]),
  windows: z.object({
    arrival: z.string(),
    gatesOpen: z.string(),
    end: z.string(),
    egressClear: z.string(),
  }),
});

export type Metro = z.infer<typeof MetroSchema>;
type StadiumRaw = z.infer<typeof StadiumSchema>;
export type Stadium = StadiumRaw & { metro: Metro };
type StageRaw = z.infer<typeof StageSchema>;
export type Stage = StageRaw & {
  code: string;
  type: "Group" | "Knockout";
};

type MatchInput = z.infer<typeof MatchInputSchema>;

export type Match = MatchInput & {
  stadium: Stadium;
  stage: Stage;
  impactScore: ImpactBucket;
  impactReason: string;
  impactDetails: string;
};

function deriveStage(s: StageRaw): Stage {
  if (s.name.startsWith("Group ")) {
    const letter = s.name.slice(6);
    return { ...s, code: `G${letter}`, type: "Group" };
  }
  const codes: Record<string, string> = {
    "Round of 32": "R32",
    "Round of 16": "R16",
    "Quarter-final": "QF",
    "Semi-final": "SF",
    "Third-place": "3RD",
    Final: "FINAL",
  };
  const code = codes[s.name];
  if (!code) throw new Error(`Cannot derive code for stage "${s.name}"`);
  return { ...s, code, type: "Knockout" };
}

let cache: Match[] | null = null;

function load(): Match[] {
  const metros = z.array(MetroSchema).parse(metrosJson);
  const stadiumsRaw = z.array(StadiumSchema).parse(stadiumsJson);
  const stagesRaw = z.array(StageSchema).parse(stagesJson);
  const matches = z.array(MatchInputSchema).parse(matchesJson);

  const metroById = new Map(metros.map((m) => [m.id, m]));
  const stadiumById = new Map<number, Stadium>();
  for (const s of stadiumsRaw) {
    const metro = metroById.get(s.metroId);
    if (!metro) throw new Error(`Stadium ${s.id} references unknown metroId ${s.metroId}`);
    stadiumById.set(s.id, { ...s, metro });
  }
  const stageById = new Map(stagesRaw.map((s) => [s.id, deriveStage(s)]));

  const enriched = matches.map((m) => {
    const stadium = stadiumById.get(m.stadiumId);
    if (!stadium) throw new Error(`Match ${m.id} references unknown stadiumId ${m.stadiumId}`);
    const stage = stageById.get(m.stageId);
    if (!stage) throw new Error(`Match ${m.id} references unknown stageId ${m.stageId}`);
    const r = rawScore({
      capacity: stadium.capacity,
      stage: stage.name,
      date: m.date,
      kickoffLocal: m.kickoffLocal,
      egressLocal: m.windows.egressClear,
      nearestRailM: stadium.accessibility.nearestRailM,
      railLinesWithin1km: stadium.accessibility.railLinesWithin1km,
      nearestHighwayM: stadium.accessibility.nearestHighwayM,
      highwayCorridors: stadium.accessibility.highwayCorridors,
    });
    return { m, stadium, stage, r };
  });

  const thresholds = bucketsFromRaws(enriched.map((e) => e.r.raw));

  return enriched.map(({ m, stadium, stage, r }) => ({
    ...m,
    stadium,
    stage,
    impactScore: bucketFor(r.raw, thresholds.p33, thresholds.p66),
    impactReason: r.reason,
    impactDetails: [
      `Estimated peak: ${Math.round(r.raw).toLocaleString()} veh/hr`,
      `Attendees: ${Math.round(r.components.attendees).toLocaleString()}`,
      `Car mode share: ${Math.round(r.components.carModeShare * 100)}%`,
      `Dispersal factor: ${r.components.dispersal.toFixed(2)}x`,
      `Rush overlap: ${r.components.rushOverlapMin} min`,
      `Day multiplier: ${r.components.dayMult.toFixed(2)}x`,
      `Stage multiplier: ${r.components.stageMult.toFixed(2)}x`,
    ].join("\n"),
  }));
}

export function getMatches(): Match[] {
  if (!cache) cache = load();
  return cache;
}

export function getMetros(): Metro[] {
  return z.array(MetroSchema).parse(metrosJson);
}
