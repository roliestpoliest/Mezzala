# World Cup 2026 Traffic Impact Planner — Design

**Date:** 2026-05-09
**Status:** Draft for review

## Purpose

Public web app that surfaces FIFA World Cup 2026 match days, times, and traffic-impact windows so users can plan when to work from home, avoid stadiums, or skip travel to host cities. Source data is the existing `world_cup_2026_schedule.csv` (104 matches across US/Canada/Mexico).

## Audience

Public. Anyone living in or commuting through a host metro area. Deep-linkable per-city URLs for SEO ("world cup la traffic").

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript
- **UI:** Tailwind CSS + shadcn/ui
- **Data fetching:** TanStack Query (client cache, devtools)
- **Map:** Leaflet + OpenStreetMap tiles (no token, no vendor lock-in)
- **Validation:** Zod
- **Hosting:** Vercel
- **Tests:** Vitest + React Testing Library; Playwright optional for e2e

Explicitly rejected:
- TanStack DB — built for live-syncing collections; 104 immutable rows do not need it.
- Database — data is static between deploys.
- Mapbox/MapLibre — token management not justified for v1.
- Live traffic API integration — scope creep, runtime cost.

## Source of Truth

JSON files committed to repo, validated with Zod at module load. CSV is a one-time import format, not the SoT.

```
data/matches.json   — array of match records, hand-editable
data/venues.json    — stadium → capacity (and lat/lng for map)
```

A one-shot `scripts/csv-to-json.ts` converts the existing CSV to `matches.json`. After that, edits happen as JSON PRs. Validation failures throw at build, blocking deploy.

## Data Model

```ts
// data/matches.json entries
type MatchInput = {
  id: number;                  // match_number
  date: string;                // ISO date, e.g. "2026-06-11"
  kickoffLocal: string;        // "13:00"
  tz: string;                  // IANA, e.g. "America/Mexico_City"
  hostCity: string;
  nearestMajorCity: string;    // used for filter/slug
  state: string;
  country: "USA" | "Canada" | "Mexico";
  stadium: string;             // joins to venues.json
  teams: [string, string];
  stage: string;               // "Group A", "Round of 32", "Final", ...
  windows: {
    arrival: string;           // "10:00"
    gatesOpen: string;
    end: string;
    egressClear: string;
  };
};

// data/venues.json entries
type Venue = {
  stadium: string;             // primary key
  capacity: number;
  lat: number;
  lng: number;
};

// computed at module load
type Match = MatchInput & {
  capacity: number;
  lat: number;
  lng: number;
  impactScore: 1 | 2 | 3;      // low | med | high
  impactReason: string;        // human-readable rationale
};
```

All shapes have Zod schemas. Loader joins on `stadium`; missing venue throws.

## Impact Score Heuristic

Pure function in `lib/score.ts`. Inputs: capacity, stage, weekday, kickoff hour (stadium-local).

```
capacityWeight: <30k=0, 30–50k=1, 50–70k=2, 70k+=3
stageWeight:    group=0, R32/R16=1, QF/SF=2, final=3
dayWeight:      Sat/Sun=0, Mon–Fri=1
hourWeight:     kickoff or egress overlaps 07:00–09:00 or 16:00–19:00 local = 1, else 0

raw = capacityWeight + stageWeight + dayWeight + hourWeight
bucket: 0–2 = low (1), 3–5 = med (2), 6+ = high (3)

reason = comma-joined contributors, e.g.
  "70k stadium, knockout, weekday rush hour"
```

Knobs are tunable; unit tests cover bucket boundaries. Not gospel.

## Architecture

```
data/matches.json ─┐
data/venues.json  ─┤
                   ▼
              lib/data.ts
   (Zod validate → join → score → module-cached typed array)
                   │
        ┌──────────┼──────────────────┐
        ▼          ▼                  ▼
  /api/matches   page loaders     /city/[slug]   /match/[id]
   (route        (SSG)             (SSG, ~12)    (SSG, 104)
    handler,
    edge cached)
                   │
                   ▼
           Client (Next.js app)
   TanStack Query → CityFilter + ViewTabs
   (List | Calendar | Map [Leaflet])
   URL state: ?city=la&view=map
```

## Routes

- `/` — landing. City filter combobox + tabs (List, Calendar, Map). URL reflects state for shareability.
- `/city/[slug]` — pre-rendered per `nearestMajorCity` (~12 pages). Same three views, scoped to that city. SEO target.
- `/match/[id]` — pre-rendered per match (104 pages). Match detail: teams, stadium, capacity, windows, impact reason, map pin.
- `/api/matches` — route handler. Returns full enriched array as JSON. `Cache-Control: public, s-maxage=31536000, immutable` (deploy-pinned). Client uses `staleTime: Infinity`.

## Components

```
components/
├── CityFilter.tsx       — shadcn combobox over unique nearestMajorCity values
├── ViewTabs.tsx         — shadcn tabs: List | Calendar | Map (URL-synced)
├── MatchList.tsx        — sortable table, expandable rows for windows
├── MatchCalendar.tsx    — month grid; cell color = max impact that day
├── MatchMap.tsx         — Leaflet, marker radius scales with capacity, popup with next match in that city
├── MatchCard.tsx        — shared row/popup body
├── ImpactBadge.tsx      — green/amber/red pill + tooltip showing impactReason
└── ui/                  — shadcn primitives
```

## File Layout

```
app/
├── layout.tsx
├── page.tsx
├── city/[slug]/page.tsx
├── match/[id]/page.tsx
└── api/matches/route.ts
components/  (as above)
lib/
├── data.ts              — load + validate + join + score; module-cached
├── score.ts             — pure heuristic; unit tested
├── slug.ts              — city → slug, slug → city
└── time.ts              — TZ-aware formatting helpers
data/
├── matches.json
└── venues.json
scripts/
└── csv-to-json.ts       — one-shot import from world_cup_2026_schedule.csv
tests/
├── score.test.ts
├── data.test.ts
└── components/*.test.tsx
```

## Edge Cases & Error Handling

- **Bad JSON shape** → Zod throws at module load → build fails. Loud > silent.
- **Missing venue capacity** → loader throws naming the stadium.
- **Timezone display** — match windows render in stadium-local TZ via `Intl.DateTimeFormat`. Calendar buckets matches by stadium-local date.
- **Slug collisions** — slugs derive from `nearestMajorCity` only (host city ignored for slug).
- **Empty filter result** → empty state: "no matches near {city}".
- **Map initial bounds** — fit to all host venues; recenter on city filter change.
- **TanStack Query** — `staleTime: Infinity`, no refetch on focus, no retries (data deploy-pinned).

## Testing

- `lib/score.ts` — table-driven unit tests covering each bucket boundary and contributor combination.
- `lib/data.ts` — load real `matches.json` + `venues.json`; assert all entries validate and join.
- Component tests (Vitest + RTL) — CityFilter, ImpactBadge, MatchList sort, ViewTabs URL sync.
- Optional Playwright e2e — landing → pick city → list scoped → switch to map → bounds recenter.

## Out of Scope (v1)

- Calendar export (.ics) — deferred.
- Live traffic API overlay — deferred.
- Authentication, user accounts, saved preferences — public, stateless.
- Multi-language — English only.
- Mobile native apps — responsive web only.

## Open Items After v1

- Add capacity-aware ICS export per city.
- Surface near-stadium transit advisories if a public-data source emerges.
- Add team filter ("show me when Mexico plays").
