# Data Architecture

Single source of truth: `world_cup_2026_schedule.csv`. All JSON in `data/` is **derived** by a build script. Hand-authored facts (venue capacity, coordinates, accessibility, metro codes, timezones) live in `data/seeds/`.

## Goals

1. CSV = canonical match schedule. Re-runnable build pipeline.
2. 3rd normal form. No repeated city/state/country strings in matches.
3. Integer IDs + foreign keys. No string joins.
4. Preserve physical city ≠ metro (Arlington vs Dallas, Inglewood vs LA, etc.).
5. Eliminate `lib/city-abbreviations.ts` and runtime `toSlug()` aggregation.

## Terminology

- **Metro** = nearest major city grouping (CSV `metro`). Entity in `data/metros.json`. Used for filtering, city pages, navigation.
- **City** (on stadium) = physical city/suburb where stadium sits (CSV `city`). Just a string field on the stadium.
- Public-facing URLs keep `/cities/[slug]` for familiarity; internal entity = Metro.

---

## Entities

### `data/metros.json` (18 metros)

```jsonc
{
  "id": 5,
  "name": "Dallas",
  "slug": "dallas",
  "code": "DFW",
  "country": "USA",
  "state": "Texas",
  "timezone": "America/Chicago"
}
```

- One row per **nearest major city** (CSV `metro`).
- `code` + `timezone` sourced from `data/seeds/metro-facts.json`.
- `state` derived from CSV `state` (CSV `state` == metro state for all current metros, including NYC/Jersey City → New Jersey via MetLife).
- **Special case**: CSV value `"New York City/Jersey City"` = single metro entity (one row). MetLife Stadium links to it via `metroId`. No separate Jersey City entity.
- No `coordinates` — only stadiums have precise coords. Derive metro centroid from stadiums if needed.

### `data/stadiums.json` (16 venues)

```jsonc
{
  "id": 3,
  "name": "AT&T Stadium",
  "slug": "att-stadium",
  "metroId": 5,         // FK → metros (Dallas)
  "city": "Arlington",  // physical city (CSV city)
  "capacity": 80000,
  "coordinates": { "lat": 32.7473, "lng": -97.0945 },
  "accessibility": {
    "nearestRailM": 9000,
    "railLinesWithin1km": 0,
    "nearestHighwayM": 600,
    "highwayCorridors": 2
  }
}
```

- `metroId` = FK to metro for grouping (Dallas page lists Arlington matches).
- `city` = physical city for display. State pulled via `stadium.metro.state` (CSV `state` == metro state).
- Loader attaches resolved metro as `stadium.metro` (Metro object). Raw `stadium.city` stays the physical string.
- Capacity/coords/accessibility from `data/seeds/stadium-facts.json` (keyed by stadium name).

### `data/stages.json` (18 stages)

```jsonc
{ "id": 1,  "name": "Group A",     "slug": "group-a"     },
{ "id": 13, "name": "Round of 32", "slug": "round-of-32" },
{ "id": 18, "name": "Final",       "slug": "final"       }
```

- 12 group stages (A–L) + 6 knockout rounds.
- `id` doubles as bracket sequence (Group A=1 … Final=18). Sort by `id`.
- `type` (`Group`/`Knockout`) and short `code` (`GA`, `R32`, `FINAL`) derived from `name` at load (`lib/data.ts`).

### `data/matches.json` (104 matches)

```jsonc
{
  "id": 1,
  "date": "2026-06-11",
  "kickoffLocal": "13:00",
  "stadiumId": 2,
  "stageId": 1,
  "teams": ["Mexico", "South Africa"],
  "windows": {
    "arrival": "10:00",
    "gatesOpen": "11:00",
    "end": "15:00",
    "egressClear": "16:00"
  }
}
```

- Pure FK references. No `city`, `stadiumCity`, `state`, `country`, `stadium`, `stage`, `tz` strings.
- No metro FK on match — derive via `stadium.metroId`. Single FK chain: match → stadium → metro.
- Timezone read via `stadium.metro.timezone` (no duplicate `tz` on match).

---

## Seeds (hand-authored, not in CSV)

### `data/seeds/metro-facts.json`

```jsonc
{
  "Los Angeles": { "code": "LA",  "timezone": "America/Los_Angeles" },
  "Dallas":      { "code": "DFW", "timezone": "America/Chicago" },
  "New York City/Jersey City": { "code": "NYC", "timezone": "America/New_York" },
  ...
}
```

Key = metro name (CSV `metro`). 18 entries.

### `data/seeds/stadium-facts.json`

```jsonc
{
  "SoFi Stadium": {
    "capacity": 70240,
    "coordinates": { "lat": 33.9534, "lng": -118.3387 },
    "accessibility": { "nearestRailM": 1000, "railLinesWithin1km": 1, "nearestHighwayM": 600, "highwayCorridors": 2 }
  },
  ...
}
```

Key = stadium name (CSV `stadium`). 16 entries. Replaces current `data/venues.json`.

---

## Build pipeline

`scripts/build-data.ts` (run via `npm run build:data`):

```
Read CSV ──► parse rows
                │
                ├─► unique metro    + metro-facts seed   → metros.json
                ├─► unique stadium  + stadium-facts seed → stadiums.json (FK metroId)
                ├─► unique stage                         → stages.json
                └─► every row                            → matches.json (FK stadiumId, stageId)
```

Steps:
1. Parse CSV.
2. Build metro table: distinct `metro`, assign sequential `id`, take `state`/`country` from any row (validate all rows for that metro agree), join seed (`code`, `timezone`) → emit `metros.json`. Fail if seed missing entry or `state` disagrees within metro.
3. Build stadium table: distinct `stadium`, resolve `metroId` from row's `metro`, map CSV `city`→stadium `city`, join seed → emit `stadiums.json`. Fail if seed missing entry. (CSV `state` consumed by metro step, not stored on stadium.)
4. Build stage table: distinct `stage`, assign id matching sequence (Group A=1…Final=18) → emit `stages.json`.
5. Build matches: map each row to FK ids, strip time zone suffix from `kickoff_local_time` (e.g. "13:00 CST" → "13:00"; tz discarded — read from metro at runtime), normalize windows → emit `matches.json`.
6. Validate: every FK resolves; counts match (104/16/18/18).

Run when CSV changes or seeds edited. Output committed.

---

## Runtime: `lib/data.ts`

```typescript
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
export type Stadium = z.infer<typeof StadiumSchema> & { metro: Metro };
export type Stage = z.infer<typeof StageSchema> & {
  code: string;            // derived: "Group A" → "GA", "Round of 32" → "R32", "Final" → "FINAL"
  type: "Group" | "Knockout";
};

export type Match = z.infer<typeof MatchInputSchema> & {
  stadium: Stadium;
  stage: Stage;
  impactScore: ImpactBucket;
  impactReason: string;
  impactDetails: string;
};
```

Loader:
1. Parse all four JSONs with zod.
2. Build `Map<number, Metro>`, `Map<number, Stadium>`, `Map<number, Stage>`.
3. Resolve `stadium.metro` via `metroId`.
4. For each stage, compute derived `code` + `type` from `name`.
5. For each match resolve `stadium` + `stage`. Throw on missing FK.
6. Compute impact scores (existing logic, now reads `stadium.capacity` + `stadium.accessibility.*` + `stadium.metro.timezone`).
7. Cache result.

---

## Lib changes

| File | Change |
|------|--------|
| `lib/city-abbreviations.ts` | **Delete.** Codes live in `metros.json`. |
| `lib/cities.ts` | Rename → `lib/metros.ts`. Group enriched matches by `m.stadium.metro.id`. Drop `toSlug` + `cityCodeFor` calls. Read pre-computed `slug`/`code` from `metro`. Public types `MetroSummary`, `MetroDetailRow`. |
| `lib/slug.ts` | Keep for URL routing only (no aggregation use). |
| `lib/data.ts` | Replace string joins with ID maps. Schema rewrite per above. |

`matchLocationLabel({ stadium }: Match)`:
```typescript
`${stadium.metro.code} ${stadium.city}, ${stadium.metro.state}`
// "DFW Arlington, Texas"
```

`metroLabel(metro: Metro)` = `` `${metro.code} ${metro.name}` ``.

Routes: `/cities/[slug]` stays user-facing (resolves slug against `metros.json`).

---

## Physical city ≠ metro examples (CSV-confirmed)

| `stadium.metro.name` | `stadium.city` | `stadium.metro.state` | Stadium |
|---|---|---|---|
| Dallas | Arlington | Texas | AT&T Stadium |
| Los Angeles | Inglewood | California | SoFi Stadium |
| New York City/Jersey City | East Rutherford | New Jersey | MetLife Stadium |
| Boston | Foxborough | Massachusetts | Gillette Stadium |
| San Francisco | Santa Clara | California | Levi's Stadium |
| Guadalajara | Zapopan | Jalisco | Estadio Akron |
| Monterrey | Guadalupe | Nuevo León | Estadio BBVA |

Metro on metro entity, physical on stadium. Both queryable, no duplication.

---

## File size

| File | Before | After |
|------|--------|-------|
| matches.json | ~52 KB | ~20 KB |
| venues.json | 4 KB | → stadiums.json ~5 KB |
| metros.json | — | ~3 KB |
| stages.json | — | ~2 KB |
| city-abbreviations.ts | 0.5 KB | (deleted) |

---

## Implementation phases

1. **Seeds** — extract current `venues.json` + `city-abbreviations.ts` into `data/seeds/stadium-facts.json` and `data/seeds/metro-facts.json`. Add timezone field.
2. **Build script** — `scripts/build-data.ts` + `npm run build:data`. Emits 4 JSON files. Commit output.
3. **Loader rewrite** — `lib/data.ts` new schemas, FK resolution, validation.
4. **Lib updates** — `lib/cities.ts` → `lib/metros.ts`, uses enriched match. Delete `lib/city-abbreviations.ts`.
5. **Component updates** — anything reading `match.city`/`match.stadium` (string) now reads `match.stadium.metro.name` (metro), `match.stadium.city` (physical), `match.stadium.name`. Update tests.
6. **Cleanup** — delete `data/venues.json`. Delete legacy fields.

---

## Future additions (no schema break)

- `metros.json`: population, mainAirport, attractions, coordinates (if metro-level map added).
- `stadiums.json`: yearOpened, surface, operator, parking.
- `stages.json`: bracket parent/child for elimination flow.
- `data/teams.json` if teams gain metadata (flag, group, FIFA rank). Currently `teams` stays as string tuple.
- **Team resolution overlay** (`data/team-resolutions.json`) — resolves bracket placeholders ("Winner Match 99", "3rd Best A/E/H/I/J") into actual qualifying teams via Wikidata SPARQL. See `specs/TEAM_RESOLUTION.md`. No schema change needed; loader applies overlay post-load. `matches.teams` stays `[string, string]`.
