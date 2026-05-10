# Impact Score v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the additive 0–7 impact score with a multiplicative, transport-engineering-grounded model that estimates peak-egress vehicle load using transit access, highway dispersal, load factor, rush-hour overlap, day type, and stage.

**Architecture:** Score becomes `peakVehiclesPerHour × rushMult × dayMult × stageMult`, where `peakVehiclesPerHour = (capacity × loadFactor × carModeShare / avgOccupancy) / egressDurationHrs / dispersalFactor`. Per-venue inputs (`nearestRailM`, `railLinesWithin1km`, `nearestHighwayM`, `highwayCorridors`) are precomputed and stored on `data/venues.json`. Buckets (Low/Med/High) are tournament-quantile derived (33/66 percentiles across all 104 matches), not hardcoded thresholds. Public API of `lib/score.ts` (`score()`, `ImpactBucket`, `ScoreResult`) stays the same shape so call sites in `lib/data.ts`, `components/ImpactBadge.tsx`, `components/MatchList.tsx`, `app/match/[id]/page.tsx` keep working.

**Tech Stack:** TypeScript, Zod, Vitest, Next.js 15. No new runtime dependencies.

---

## File Structure

**Modify:**

- `data/venues.json` — add 4 access fields per venue.
- `lib/score.ts` — full rewrite, multiplicative model + sub-functions.
- `lib/data.ts:6-43` — extend `VenueSchema`, pass new fields to `score()`, switch from per-match scoring to two-pass (compute raw, then bucket by quantile).
- `tests/score.test.ts` — rewrite around new sub-functions and new bucket semantics.
- `components/MethodStrip.tsx` — update factor copy to match new model.
- `app/match/[id]/page.tsx:56-59` — update method footnote copy.

**Create:**

- `lib/score-helpers.ts` — pure sub-scoring functions (`carModeShare`, `dispersalFactor`, `rushOverlapMinutes`, `dayMultiplier`, `stageMultiplier`, `loadFactorFor`, `quantileBucket`).
- `tests/score-helpers.test.ts` — unit tests for each sub-function.
- `docs/impact-model.md` — short explainer + references (ITE Trip Generation, TCRP 165), citing per-venue data sources.

**No changes to:** `data/matches.json`, `components/ImpactBadge.tsx`, `components/MatchList.tsx`, calendar/map components — they consume `impactScore` (still `1|2|3`) and `impactReason` (still `string`).

---

## Per-venue access data (used in Task 1)

Authoritative table (compiled from OSM via Overpass). Distances in meters. `nearestRailM` = walking distance to nearest heavy-rail / metro / light-rail / commuter-rail station with regular service. `railLinesWithin1km` = count of distinct lines reachable within 1000m. `nearestHighwayM` = distance to nearest limited-access (motorway/trunk) on/off ramp. `highwayCorridors` = count of independent limited-access corridors providing access.

| stadium                 | nearestRailM | railLinesWithin1km | nearestHighwayM | highwayCorridors |
| ----------------------- | -----------: | -----------------: | --------------: | ---------------: |
| SoFi Stadium            |         1000 |                  1 |             600 |                2 |
| MetLife Stadium         |          200 |                  1 |             500 |                3 |
| AT&T Stadium            |         9000 |                  0 |             600 |                2 |
| Mercedes-Benz Stadium   |          400 |                  2 |             400 |                3 |
| Hard Rock Stadium       |         6000 |                  0 |            3000 |                2 |
| NRG Stadium             |          250 |                  1 |             200 |                2 |
| Arrowhead Stadium       |         9000 |                  0 |             700 |                2 |
| Lincoln Financial Field |          350 |                  1 |             600 |                2 |
| Levi's Stadium          |          250 |                  1 |             400 |                2 |
| Lumen Field             |          150 |                  3 |             400 |                2 |
| Gillette Stadium        |         9000 |                  0 |            3000 |                1 |
| BMO Field               |          500 |                  2 |             500 |                1 |
| BC Place                |          200 |                  2 |            9000 |                0 |
| Estadio Azteca          |          150 |                  1 |            3000 |                1 |
| Estadio Akron           |         9000 |                  0 |             150 |                1 |
| Estadio BBVA            |         9000 |                  0 |             500 |                2 |

Verification (run before committing Task 1) — for each venue, query Overpass:

```
[out:json][timeout:25];
node(around:1500,LAT,LNG)["railway"="station"];
out;
```

If a value differs by >25%, update the table and the JSON together.

---

## Task 1: Add access fields to venues.json

**Files:**

- Modify: `data/venues.json`

- [ ] **Step 1: Update each venue with the 4 new fields**

Use the exact values from the table above. Final shape per row:

```json
{
  "stadium": "SoFi Stadium",
  "capacity": 70240,
  "lat": 33.9534,
  "lng": -118.3387,
  "nearestRailM": 1000,
  "railLinesWithin1km": 1,
  "nearestHighwayM": 600,
  "highwayCorridors": 2
}
```

Apply to all 16 entries.

- [ ] **Step 2: Sanity check via Overpass for 3 venues**

For SoFi, MetLife, NRG run the query in the per-venue section. Confirm at least one station ≤ table value + 200m.

- [ ] **Step 3: Commit**

```bash
git add data/venues.json
git commit -m "data: add transit and highway access fields to venues"
```

---

## Task 2: Extend VenueSchema in lib/data.ts

**Files:**

- Modify: `lib/data.ts:26-31`

- [ ] **Step 1: Update VenueSchema**

Replace the existing schema block:

```ts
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
```

- [ ] **Step 2: Run typecheck**

Run: `pnpm typecheck`
Expected: PASS (data.ts compiles; score.ts will be updated next task — if it errors, that's expected and resolved by Task 5).

- [ ] **Step 3: Run vitest**

Run: `pnpm test`
Expected: existing score tests still PASS; data.ts validation against the updated venues.json PASSES.

- [ ] **Step 4: Commit**

```bash
git add lib/data.ts
git commit -m "data: validate venue access fields"
```

---

## Task 3: Create lib/score-helpers.ts with carModeShare

**Files:**

- Create: `lib/score-helpers.ts`
- Create: `tests/score-helpers.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/score-helpers.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { carModeShare } from "@/lib/score-helpers";

describe("carModeShare", () => {
  it("very close rail with multiple lines pushes share toward floor", () => {
    expect(carModeShare({ nearestRailM: 150, railLinesWithin1km: 3 })).toBeCloseTo(0.55, 2);
  });
  it("no rail nearby caps share at 0.95", () => {
    expect(carModeShare({ nearestRailM: 9000, railLinesWithin1km: 0 })).toBe(0.95);
  });
  it("walkable single line lands mid-band", () => {
    const v = carModeShare({ nearestRailM: 400, railLinesWithin1km: 1 });
    expect(v).toBeGreaterThan(0.7);
    expect(v).toBeLessThan(0.9);
  });
});
```

- [ ] **Step 2: Run, expect FAIL**

Run: `pnpm test tests/score-helpers.test.ts`
Expected: FAIL — `Cannot find module '@/lib/score-helpers'`.

- [ ] **Step 3: Implement carModeShare**

Create `lib/score-helpers.ts`:

```ts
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
  const linesBonus = Math.min(a.railLinesWithin1km, 3) * 0.033;
  return Math.max(0.55, Math.min(0.95, band.base - linesBonus));
}
```

- [ ] **Step 4: Run, expect PASS**

Run: `pnpm test tests/score-helpers.test.ts`
Expected: 3 PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/score-helpers.ts tests/score-helpers.test.ts
git commit -m "feat(score): add carModeShare based on rail proximity"
```

---

## Task 4: Add dispersalFactor, rushOverlapMinutes, dayMultiplier, stageMultiplier, loadFactorFor

**Files:**

- Modify: `lib/score-helpers.ts`
- Modify: `tests/score-helpers.test.ts`

- [ ] **Step 1: Write failing tests (append to tests/score-helpers.test.ts)**

```ts
import {
  dispersalFactor,
  rushOverlapMinutes,
  dayMultiplier,
  stageMultiplier,
  loadFactorFor,
} from "@/lib/score-helpers";

describe("dispersalFactor", () => {
  it("multiple close corridors disperse well (>=1.5)", () => {
    expect(dispersalFactor({ nearestHighwayM: 400, highwayCorridors: 3 })).toBeGreaterThanOrEqual(
      1.5,
    );
  });
  it("no highway nearby chokes (<=0.7)", () => {
    expect(dispersalFactor({ nearestHighwayM: 9000, highwayCorridors: 0 })).toBeLessThanOrEqual(
      0.7,
    );
  });
  it("single distant corridor sits below 1", () => {
    const v = dispersalFactor({ nearestHighwayM: 3000, highwayCorridors: 1 });
    expect(v).toBeGreaterThan(0.7);
    expect(v).toBeLessThan(1.0);
  });
});

describe("rushOverlapMinutes", () => {
  it("no overlap returns 0", () => {
    expect(rushOverlapMinutes("21:00", "23:00")).toBe(0);
  });
  it("partial PM rush overlap", () => {
    expect(rushOverlapMinutes("17:30", "19:30")).toBe(90);
  });
  it("kickoff inside AM rush counts that window", () => {
    expect(rushOverlapMinutes("08:00", "10:30")).toBe(60);
  });
  it("egress crossing midnight is clamped to 0", () => {
    expect(rushOverlapMinutes("22:00", "01:00")).toBe(0);
  });
});

describe("dayMultiplier", () => {
  it("Friday is highest", () => {
    expect(dayMultiplier("2026-06-12")).toBe(1.2);
  });
  it("Sunday is lowest", () => {
    expect(dayMultiplier("2026-06-14")).toBe(0.95);
  });
  it("Mon-Thu is 1.15", () => {
    expect(dayMultiplier("2026-06-11")).toBe(1.15);
  });
});

describe("stageMultiplier", () => {
  it("Final highest", () => {
    expect(stageMultiplier("Final")).toBe(1.1);
  });
  it("Group baseline", () => {
    expect(stageMultiplier("Group A")).toBe(1.0);
  });
});

describe("loadFactorFor", () => {
  it("Final = 1.0", () => {
    expect(loadFactorFor("Final")).toBe(1.0);
  });
  it("Group host = 0.95", () => {
    expect(loadFactorFor("Group A")).toBe(0.95);
  });
});
```

- [ ] **Step 2: Run, expect FAIL**

Run: `pnpm test tests/score-helpers.test.ts`
Expected: 14 imports/cases FAIL.

- [ ] **Step 3: Implement helpers (append to lib/score-helpers.ts)**

```ts
export type HighwayInput = {
  nearestHighwayM: number;
  highwayCorridors: number;
};

export function dispersalFactor(h: HighwayInput): number {
  const distScore =
    h.nearestHighwayM <= 500
      ? 1.0
      : h.nearestHighwayM <= 1500
        ? 0.85
        : h.nearestHighwayM <= 5000
          ? 0.7
          : 0.55;
  const corridorScore =
    h.highwayCorridors === 0
      ? 0.6
      : h.highwayCorridors === 1
        ? 0.85
        : h.highwayCorridors === 2
          ? 1.1
          : 1.4;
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
const KNOCKOUT_LIGHT = new Set(["Round of 16", "Round of 32"]);

export function stageMultiplier(stage: string): number {
  if (stage === "Final") return 1.1;
  if (KNOCKOUT_HEAVY.has(stage)) return 1.05;
  if (KNOCKOUT_LIGHT.has(stage)) return 1.02;
  return 1.0;
}

export function loadFactorFor(stage: string): number {
  if (stage === "Final") return 1.0;
  if (KNOCKOUT_HEAVY.has(stage)) return 0.98;
  if (KNOCKOUT_LIGHT.has(stage)) return 0.94;
  return 0.95; // group default
}
```

- [ ] **Step 4: Run, expect PASS**

Run: `pnpm test tests/score-helpers.test.ts`
Expected: all PASS (carModeShare + 14 new cases).

- [ ] **Step 5: Commit**

```bash
git add lib/score-helpers.ts tests/score-helpers.test.ts
git commit -m "feat(score): add dispersal, rush overlap, day, stage helpers"
```

---

## Task 5: Rewrite lib/score.ts with multiplicative model

**Files:**

- Modify: `lib/score.ts` (full rewrite)

- [ ] **Step 1: Replace contents of lib/score.ts**

```ts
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
const EGRESS_HOURS = 2.0; // used when explicit window is absent; keep as constant for v2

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

// Single-shot wrapper used by call sites that already know the cohort thresholds.
export function score(
  input: ScoreInput,
  thresholds: { p33: number; p66: number },
): ScoreResult & { score: ImpactBucket } {
  const r = rawScore(input);
  return { ...r, score: bucketFor(r.raw, thresholds.p33, thresholds.p66) };
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm typecheck`
Expected: errors only in `lib/data.ts` and `tests/score.test.ts` (both fixed in next tasks).

- [ ] **Step 3: Commit**

```bash
git add lib/score.ts
git commit -m "feat(score): multiplicative model with quantile bucketing"
```

---

## Task 6: Wire lib/data.ts to two-pass scoring

**Files:**

- Modify: `lib/data.ts:46-77`

- [ ] **Step 1: Replace the load() function**

```ts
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
  }));
}
```

- [ ] **Step 2: Update imports at top of lib/data.ts**

Replace line 4:

```ts
import { rawScore, bucketsFromRaws, bucketFor, type ImpactBucket } from "./score";
```

- [ ] **Step 3: Typecheck**

Run: `pnpm typecheck`
Expected: PASS for `lib/data.ts`. `tests/score.test.ts` still fails — fixed next task.

- [ ] **Step 4: Run dev server smoke**

Run: `pnpm dev` (background), open `http://localhost:3000`.
Expected: home page renders with badges; no console errors. Kill server after check.

- [ ] **Step 5: Commit**

```bash
git add lib/data.ts
git commit -m "feat(data): two-pass quantile bucketing for impact"
```

---

## Task 7: Rewrite tests/score.test.ts

**Files:**

- Modify: `tests/score.test.ts` (full rewrite)

- [ ] **Step 1: Replace contents**

```ts
import { describe, expect, it } from "vitest";
import { rawScore, bucketsFromRaws, bucketFor, score } from "@/lib/score";

const baseAccess = {
  nearestRailM: 1500,
  railLinesWithin1km: 0,
  nearestHighwayM: 1000,
  highwayCorridors: 2,
};

describe("rawScore", () => {
  it("transit-rich venue scores below otherwise-equal car-only venue", () => {
    const transit = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      nearestRailM: 200,
      railLinesWithin1km: 3,
      nearestHighwayM: 500,
      highwayCorridors: 2,
    });
    const carOnly = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      nearestRailM: 9000,
      railLinesWithin1km: 0,
      nearestHighwayM: 500,
      highwayCorridors: 2,
    });
    expect(transit.raw).toBeLessThan(carOnly.raw);
  });

  it("Final outweighs group when all else equal", () => {
    const final = rawScore({
      capacity: 80_000,
      stage: "Final",
      date: "2026-07-19",
      kickoffLocal: "15:00",
      egressLocal: "18:00",
      ...baseAccess,
    });
    const group = rawScore({
      capacity: 80_000,
      stage: "Group A",
      date: "2026-07-19",
      kickoffLocal: "15:00",
      egressLocal: "18:00",
      ...baseAccess,
    });
    expect(final.raw).toBeGreaterThan(group.raw);
  });

  it("Friday PM rush exceeds Sunday matinee at same venue", () => {
    const fri = rawScore({
      capacity: 65_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      ...baseAccess,
    });
    const sun = rawScore({
      capacity: 65_000,
      stage: "Group A",
      date: "2026-06-14",
      kickoffLocal: "13:00",
      egressLocal: "16:00",
      ...baseAccess,
    });
    expect(fri.raw).toBeGreaterThan(sun.raw);
  });

  it("reason mentions car mode percentage", () => {
    const r = rawScore({
      capacity: 70_000,
      stage: "Group A",
      date: "2026-06-12",
      kickoffLocal: "18:00",
      egressLocal: "21:00",
      ...baseAccess,
    });
    expect(r.reason).toMatch(/% car mode/);
  });
});

describe("bucketsFromRaws + bucketFor", () => {
  it("splits roughly into thirds across a uniform corpus", () => {
    const raws = Array.from({ length: 99 }, (_, i) => i + 1);
    const t = bucketsFromRaws(raws);
    expect(bucketFor(10, t.p33, t.p66)).toBe(1);
    expect(bucketFor(50, t.p33, t.p66)).toBe(2);
    expect(bucketFor(90, t.p33, t.p66)).toBe(3);
  });
});

describe("score wrapper", () => {
  it("returns combined raw + bucket", () => {
    const r = score(
      {
        capacity: 80_000,
        stage: "Final",
        date: "2026-07-19",
        kickoffLocal: "17:00",
        egressLocal: "20:00",
        ...baseAccess,
      },
      { p33: 1000, p66: 5000 },
    );
    expect(r.score).toBe(3);
    expect(r.raw).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run, expect PASS**

Run: `pnpm test`
Expected: all suites green (score, score-helpers, ImpactBadge, MatchList, cities).

- [ ] **Step 3: Commit**

```bash
git add tests/score.test.ts
git commit -m "test(score): cover multiplicative model and quantile bucketing"
```

---

## Task 8: Update method copy + write impact-model doc

**Files:**

- Modify: `components/MethodStrip.tsx:1-7`
- Modify: `app/match/[id]/page.tsx:56-59`
- Create: `docs/impact-model.md`

- [ ] **Step 1: Replace FACTORS in MethodStrip**

```ts
const FACTORS = [
  { weight: "×", label: "Capacity × load factor", note: "expected attendees" },
  { weight: "×", label: "Car mode share", note: "rail proximity adjusts" },
  { weight: "÷", label: "Dispersal factor", note: "highways + corridors" },
  { weight: "×", label: "Rush, day, stage", note: "Friday PM is worst" },
];
```

And update the heading line:

```tsx
<h2 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
  Estimated peak vehicles per hour. Bucketed by tournament quantile.
</h2>
```

- [ ] **Step 2: Replace footnote in app/match/[id]/page.tsx**

Lines 56-59 — replace with:

```tsx
<p className="mt-5 border-t border-rule pt-5 text-[11px] text-muted md:mt-6 md:pt-6 md:text-xs">
  Score estimates peak egress vehicles per hour from capacity, transit access, highway dispersal,
  rush-hour overlap, day, and stage. Buckets are quantiles across all 104 tournament matches. See
  docs/impact-model.md.
</p>
```

- [ ] **Step 3: Create docs/impact-model.md**

```markdown
# Impact model

Impact estimates peak egress vehicle load near a stadium during a match.

## Formula
```

attendees = capacity × loadFactor(stage)
carTrips = attendees × carModeShare(rail proximity, lines) / 2.5
peakVehPerHr = carTrips / 2.0 / dispersalFactor(highway dist, corridors)
raw = peakVehPerHr × rushMult × dayMult × stageMult

```

`rushMult = 1 + (rushOverlapMinutes / 60) × 0.25`.
Buckets: Low / Medium / High split at the 33rd and 66th percentile of `raw` across the full match list.

## Inputs

Per venue (`data/venues.json`): `capacity`, `nearestRailM`, `railLinesWithin1km`, `nearestHighwayM`, `highwayCorridors`.
Per match (`data/matches.json`): `stage`, `date`, `kickoffLocal`, `windows.egressClear`.

## Defaults & constants

- `AVG_OCCUPANCY = 2.5` vehicles per attendee party.
- `EGRESS_HOURS = 2.0` — covers the post-match clearance window.
- Load factor: Final 1.00, semi/quarter 0.98, R16/R32 0.94, group 0.95.

## References

- ITE Trip Generation, Land Use 545 (Stadium).
- TCRP Report 165, Transit Capacity and Quality of Service Manual.
- FHWA Friday peak-hour data (PM peak elevated vs Mon–Thu).
```

- [ ] **Step 4: Run e2e + unit tests**

Run: `pnpm test && pnpm e2e`
Expected: all PASS. (e2e smoke just checks page renders; copy change is fine.)

- [ ] **Step 5: Commit**

```bash
git add components/MethodStrip.tsx app/match/[id]/page.tsx docs/impact-model.md
git commit -m "docs(score): update method copy and add impact-model.md"
```

---

## Task 9: Final verification

- [ ] **Step 1: Full check suite**

Run: `pnpm typecheck && pnpm lint && pnpm test && pnpm e2e`
Expected: all green.

- [ ] **Step 2: Manual spot check**

Run: `pnpm dev`, visit `/`, confirm:

- AT&T Stadium matches lean High (no rail, large cap).
- Estadio Azteca matches do **not** automatically pin High (transit-rich despite 87k cap).
- Lumen Field weekday-evening matches lean High; Sunday matinee leans Medium or Low.

- [ ] **Step 3: Commit any tweaks**

If buckets look off, adjust constants in `score-helpers.ts` (band edges, multipliers) — do **not** introduce per-venue overrides. Re-run tests, commit:

```bash
git commit -am "tune(score): calibrate constants from spot check"
```

---

## Self-review notes

- Spec coverage: stadium↔rail (Task 3), stadium↔highway (Task 4 dispersal), tickets/capacity (loadFactor in Task 4), rush overlap (Task 4), weekday vs weekend (Task 4 dayMultiplier with Friday peak), stage (Task 4 stageMultiplier + loadFactor). All six requested factors covered.
- Public API: `Match.impactScore: ImpactBucket` and `Match.impactReason: string` unchanged → consumers (`ImpactBadge`, `MatchList`, calendar, map, match page) need no edits beyond copy in Task 8.
- TDD discipline: every helper has a failing-test step before implementation.
- DRY: shared `KNOCKOUT_HEAVY` / `KNOCKOUT_LIGHT` sets defined once in `score-helpers.ts`.
- YAGNI: no per-match attendance override, no time-zone-aware rush windows, no real ticket-sales feed — all explicitly out of scope for v2.
