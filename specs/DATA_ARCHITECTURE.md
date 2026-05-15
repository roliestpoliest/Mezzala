# Data Architecture Refactoring Proposal

## Current State Analysis

### What's Being Queried & Computed

1. **City Aggregation** (`lib/cities.ts`)
   - Every render aggregates matches by `nearestMajorCity`
   - Computes city summaries (name, code, slug, country, match count)
   - Filters matches by city repeatedly

2. **City Codes** (`lib/city-abbreviations.ts`)
   - Hardcoded lookup table (18 entries)
   - Called during city aggregation
   - Called during rendering for display labels

3. **Slugs** (`lib/slug.ts`)
   - Computed from city names during aggregation
   - Could be pre-computed

4. **Venue Lookup** (`lib/data.ts`)
   - Maps stadium names to venue data
   - Enriches matches with capacity, coordinates, rail/highway info

5. **Regional Info** (`lib/cities.ts`)
   - Derives region from `hostCity + state` (could be sourced)
   - Date ranges computed from match dates

---

## Proposed Data Structure

### Option 1: Add `cities.json` (Recommended)

Create a new relational master file that establishes city metadata once:

```json
[
  {
    "id": "mexico-city",
    "name": "Mexico City",
    "slug": "mexico-city",
    "code": "CDMX",
    "country": "Mexico",
    "timezone": "America/Mexico_City",
    "region": "Ciudad de México",
    "coordinates": {
      "lat": 19.4326,
      "lng": -99.1332
    }
  },
  {
    "id": "los-angeles",
    "name": "Los Angeles",
    "slug": "los-angeles",
    "code": "LA",
    "country": "USA",
    "timezone": "America/Los_Angeles",
    "region": "California",
    "coordinates": {
      "lat": 34.0522,
      "lng": -118.2437
    }
  },
  ...
]
```

**Benefits:**
- ✅ Single source of truth for city metadata
- ✅ Eliminates hardcoded city-abbreviations.ts lookup
- ✅ Pre-computed slugs (no runtime generation)
- ✅ Timezone data available for UI (future use)
- ✅ City coordinates for potential city-level map features
- ✅ Reduces computation during aggregation

**Changes Needed:**
1. Create `data/cities.json` with all 18 host cities
2. Remove/simplify `lib/city-abbreviations.ts`
3. Update `lib/cities.ts` to join with cities data
4. Update `lib/data.ts` schema to reference city ID instead of string

---

### Option 2: Enhance `matches.json` (Hybrid)

Add city reference fields to each match:

```json
{
  "id": 1,
  "date": "2026-06-11",
  "kickoffLocal": "13:00",
  "tz": "America/Mexico_City",
  "city": {
    "id": "mexico-city",
    "name": "Mexico City",
    "code": "CDMX",
    "slug": "mexico-city"
  },
  "hostCity": "Mexico City",
  "state": "Ciudad de México",
  ...
}
```

**Pros:**
- ✅ City data travels with match
- ✅ Faster match lookups
- ✅ Easier denormalization for APIs

**Cons:**
- ❌ Redundant data (city info repeated 80+ times)
- ❌ Harder to maintain (update city in one place)
- ❌ Larger JSON file

---

### Option 3: Link Stadium to City (Best for Venues)

Enhance `venues.json` to include city and stadium-specific info:

```json
[
  {
    "stadium": "Estadio Azteca",
    "city": "mexico-city",
    "capacity": 87506,
    "lat": 19.3029,
    "lng": -99.1611,
    "nearestRailM": 2000,
    "railLinesWithin1km": 1,
    "nearestHighwayM": 500,
    "highwayCorridors": 3,
    "yearBuilt": 1966,
    "surface": "grass"
  },
  ...
]
```

**Benefits:**
- ✅ Stadium facts grouped together
- ✅ City-stadium relationship explicit
- ✅ Ready for expansion (surface, year built, etc.)
- ✅ Easier venue filtering/searching

---

## Recommended Implementation: Option 1 + 3

Combine both approaches for optimal organization:

### Data Flow
```
cities.json ──────┐
                  ├─→ Match enrichment pipeline
matches.json ─────┤   (in lib/data.ts)
                  │
venues.json ──────┤   Lookup by:
                  ├─→ Stadium → City ID
              ┌───┘   City ID → City metadata
              │
            Match[] (fully enriched)
```

### Files to Create/Modify

#### New File: `data/cities.json`
```json
[
  {
    "id": "mexico-city",
    "name": "Mexico City",
    "slug": "mexico-city",
    "code": "CDMX",
    "country": "Mexico",
    "timezone": "America/Mexico_City",
    "region": "Ciudad de México"
  },
  {
    "id": "guadalajara",
    "name": "Guadalajara",
    "slug": "guadalajara",
    "code": "GDL",
    "country": "Mexico",
    "timezone": "America/Mexico_City",
    "region": "Jalisco"
  },
  ...
  (18 total cities)
]
```

#### Update: `data/venues.json`
Add city ID to each venue:
```json
[
  {
    "stadium": "Estadio Azteca",
    "cityId": "mexico-city",
    "capacity": 87506,
    ...
  },
  ...
]
```

#### Update: `data/matches.json`
Add city ID reference (optional, but recommended):
```json
{
  "id": 1,
  "date": "2026-06-11",
  "cityId": "mexico-city",
  "nearestMajorCity": "Mexico City",
  ...
}
```

#### Remove: `lib/city-abbreviations.ts`
Move lookup logic into data loading pipeline.

#### Update: `lib/data.ts`
```typescript
import citiesJson from "@/data/cities.json";

const CitySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  code: z.string(),
  country: z.enum(["USA", "Canada", "Mexico"]),
  timezone: z.string(),
  region: z.string(),
});

type City = z.infer<typeof CitySchema>;

function loadCities(): Map<string, City> {
  const cities = z.array(CitySchema).parse(citiesJson);
  return new Map(cities.map((c) => [c.id, c]));
}

// In load():
const cities = loadCities();
const cityByStadium = new Map(
  venues.map((v) => [v.stadium, cities.get(v.cityId)])
);
```

#### Update: `lib/cities.ts`
```typescript
export function citiesFromMatches(matches: Match[]): CitySummary[] {
  const map = new Map<string, CitySummary>();
  for (const m of matches) {
    const key = m.nearestMajorCity;
    const existing = map.get(key);
    if (existing) {
      existing.matchCount += 1;
    } else {
      // City metadata now comes from Match (already enriched)
      map.set(key, {
        name: m.cityName,        // from enriched data
        airportCode: m.cityCode,  // from enriched data
        slug: m.citySlug,         // from enriched data
        country: m.country,
        matchCount: 1,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}
```

---

## What Gets Eliminated

| Item | Current | After | Benefit |
|------|---------|-------|---------|
| City code lookup | 18 hardcoded entries | cities.json | Single source of truth |
| Slug computation | Runtime toSlug() | Pre-computed | Faster aggregation |
| Venue lookup | Map by stadium name | Pre-indexed cityId | Simpler join logic |
| Region extraction | `${hostCity}, ${state}` | cities.json | Normalized data |
| Country inference | From match | Match enriched | Direct access |

---

## What Gets Added

| New Data | Location | Purpose |
|----------|----------|---------|
| City timezone | cities.json | Future time display features |
| City ID | venues.json, matches.json | Relational integrity |
| Region field | cities.json | Normalized vs computed |
| Pre-computed slug | cities.json | Eliminates runtime generation |

---

## Migration Path

### Phase 1: Create cities.json
- Create `data/cities.json` with all 18 cities
- Create schema, types, and loader in `lib/data.ts`

### Phase 2: Update venues.json
- Add `cityId` field to each venue
- Update venue lookup to use cityId

### Phase 3: Update matches.json (optional)
- Add `cityId` field for explicit references
- Keeps backward compatibility if needed

### Phase 4: Update lib/data.ts
- Integrate city loading
- Update enrichment pipeline to pass city metadata to Match type

### Phase 5: Update lib/cities.ts
- Remove toSlug() calls
- Access pre-computed slug from Match

### Phase 6: Cleanup
- Remove `lib/city-abbreviations.ts` after migration
- Update tests to use new city structure

---

## Scale & Performance

### Current Bottlenecks
- `citiesFromMatches()` called on every render for homepage
- City aggregation is O(n) where n = matches (~80)
- 18 hardcoded city entries duplicated in lookups

### After Refactoring
- Cities loaded once in `lib/data.ts`
- City data cached in Map structure
- No runtime slug generation
- Direct city metadata access from Match object

### Data Volume
```
matches.json:     ~80 matches × ~200 bytes = ~16 KB
venues.json:      ~12 stadiums × ~100 bytes = ~1.2 KB
cities.json:      ~18 cities × ~150 bytes = ~2.7 KB
city-abbr.ts:     ~500 bytes
Total savings:    ~500 bytes + computation time
```

---

## Type Changes

Current:
```typescript
export type Match = MatchInput & {
  capacity: number;
  lat: number;
  lng: number;
  impactScore: ImpactBucket;
  impactReason: string;
  impactDetails: string;
};
```

After:
```typescript
export type Match = MatchInput & {
  capacity: number;
  lat: number;
  lng: number;
  impactScore: ImpactBucket;
  impactReason: string;
  impactDetails: string;
  // City metadata (from cities.json)
  cityId: string;
  cityName: string;        // e.g., "Los Angeles"
  citySlug: string;        // e.g., "los-angeles"
  cityCode: string;        // e.g., "LA"
  cityTimezone: string;    // e.g., "America/Los_Angeles"
  cityRegion: string;      // e.g., "California"
};
```

---

## Future Extensibility

With cities.json, you can easily add:
```json
{
  "id": "los-angeles",
  "name": "Los Angeles",
  "slug": "los-angeles",
  "code": "LA",
  "country": "USA",
  "timezone": "America/Los_Angeles",
  "region": "California",
  "coordinates": { "lat": 34.0522, "lng": -118.2437 },
  
  // Future additions:
  "population": 3900000,
  "isCoastal": true,
  "primaryArport": "LAX",
  "metropolitanArea": "Los Angeles–Long Beach–Anaheim",
  "funFact": "..."
}
```

---

## Summary

**Recommended**: Implement Option 1 + 3
- Create `data/cities.json` as master city reference
- Update `data/venues.json` to include cityId
- Enrich Match type with city metadata during load
- Eliminate runtime computations and hardcoded lookups
- Future-proof for additional city/venue data
