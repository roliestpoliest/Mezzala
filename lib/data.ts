import { z } from "zod";
import matchesJson from "@/data/matches.json";
import venuesJson from "@/data/venues.json";
import { rawScore, bucketsFromRaws, bucketFor, type ImpactBucket } from "./score";

const MatchInputSchema = z.object({
  id: z.number(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kickoffLocal: z.string(),
  tz: z.string(),
  hostCity: z.string(),
  nearestMajorCity: z.string(),
  state: z.string(),
  country: z.enum(["USA", "Canada", "Mexico"]),
  stadium: z.string(),
  teams: z.tuple([z.string(), z.string()]),
  stage: z.string(),
  windows: z.object({
    arrival: z.string(),
    gatesOpen: z.string(),
    end: z.string(),
    egressClear: z.string(),
  }),
});

const VenueSchema = z.object({
  stadium: z.string(),
  capacity: z.number().int().positive(),
  lat: z.number(),
  lng: z.number(),
  nearestRailM: z.number().nonnegative(),
  railLinesWithin1km: z.number().int().nonnegative(),
  nearestHighwayM: z.number().nonnegative(),
  highwayCorridors: z.number().int().nonnegative(),
});

export type MatchInput = z.infer<typeof MatchInputSchema>;
export type Venue = z.infer<typeof VenueSchema>;

export type Match = MatchInput & {
  capacity: number;
  lat: number;
  lng: number;
  impactScore: ImpactBucket;
  impactReason: string;
  impactDetails: string;
};

let cache: Match[] | null = null;

function load(): Match[] {
  const matches = z.array(MatchInputSchema).parse(matchesJson);
  const venues = z.array(VenueSchema).parse(venuesJson);
  const venueByStadium = new Map(venues.map((v) => [v.stadium, v]));

  const enriched = matches.map((m) => {
    const venue = venueByStadium.get(m.stadium);
    if (!venue) {
      throw new Error(`Missing venue entry for stadium: ${m.stadium}`);
    }
    const r = rawScore({
      capacity: venue.capacity,
      stage: m.stage,
      date: m.date,
      kickoffLocal: m.kickoffLocal,
      egressLocal: m.windows.egressClear,
      nearestRailM: venue.nearestRailM,
      railLinesWithin1km: venue.railLinesWithin1km,
      nearestHighwayM: venue.nearestHighwayM,
      highwayCorridors: venue.highwayCorridors,
    });
    return { m, venue, r };
  });

  const thresholds = bucketsFromRaws(enriched.map((e) => e.r.raw));

  return enriched.map(({ m, venue, r }) => ({
    ...m,
    capacity: venue.capacity,
    lat: venue.lat,
    lng: venue.lng,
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
