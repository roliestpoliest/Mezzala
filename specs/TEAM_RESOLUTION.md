# Team Resolution (Backlog)

**Status**: Future work. Not implemented. Current schema reserves the integration points so adding this later requires no migration.

## Problem

CSV scrape captures bracket placeholders for knockout matches:
- `"Winner Match 99"` / `"Loser Match 99"`
- `"Runner-up Group A"` / `"3rd Best A/E/H/I/J"`
- `"1st Group B"` etc.

These strings ship as-is in `matches.json` `teams` tuple. Once tournament progresses and brackets resolve, displayed team labels should swap to actual countries (Argentina, Brazil, etc.).

## Strategy: overlay file, no schema migration

Current `matches.teams: [string, string]` accepts any string — placeholder today, real team name later. **Source data never gets mutated.** Resolution lives in a separate overlay.

### `data/team-resolutions.json` (future)

```jsonc
{
  "schemaVersion": 1,
  "fetchedAt": "2026-06-28T22:00:00Z",
  "source": "wikidata",
  "resolutions": {
    "97": { "teams": ["Argentina", "Germany"] },
    "99": { "teams": ["Brazil",    "France"]  }
  }
}
```

Keyed by `matches.id`. Missing entry = placeholder still authoritative.

### Loader merge

`lib/data.ts` post-load step:

```typescript
function applyResolutions(matches: Match[]): Match[] {
  const overlay = loadResolutions();           // returns Map<number, string[]>
  if (!overlay) return matches;                 // no overlay file = pass through
  return matches.map((m) => {
    const r = overlay.get(m.id);
    return r ? { ...m, teams: r as [string, string], teamsResolved: true } : { ...m, teamsResolved: false };
  });
}
```

Add `teamsResolved: boolean` to `Match` type. UI can show placeholder differently (greyed/italic).

## Source: Wikidata SPARQL

Free, no auth, structured. Tournament entity = `Q5020214`.

### Example query (per-match teams)

```sparql
SELECT ?match ?matchLabel ?team1Label ?team2Label ?matchOrder WHERE {
  ?match wdt:P31 wd:Q16466010 ;          # instance of football match
         wdt:P1132 ?matchOrder .          # match number
  ?match p:P710 ?p1, ?p2 .                # participants
  ?p1 ps:P710 ?team1 . ?p1 pq:P1352 ?r1 . # participant + role (home)
  ?p2 ps:P710 ?team2 . ?p2 pq:P1352 ?r2 .
  FILTER(?match ∈ <list of 2026 WC matches>)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
```

Endpoint: `https://query.wikidata.org/sparql`. Format: JSON. Rate-limit: ~5 req/sec, generous.

### Mapping

Wikidata `match number` (P1132) → our `matches.id`. Wikidata team `label@en` → our team string (validate against fixed country list).

## Fetch script (future)

`scripts/resolve-teams.ts`:

1. Run SPARQL against Wikidata.
2. Parse rows → `{ matchId, teams: [string, string] }`.
3. Validate team names against allowlist (48 qualified countries).
4. Merge with existing `team-resolutions.json` (keep last-known if Wikidata regresses).
5. Write file with `fetchedAt` timestamp.

Run via `npm run resolve:teams`. Schedule manually or via GitHub Action cron after key dates:
- 2026-06-27 (group stage ends)
- 2026-07-02 (R32 ends)
- 2026-07-06 (R16 ends)
- 2026-07-11 (QF ends)
- 2026-07-15 (SF ends)

## Fallback chain

1. `team-resolutions.json` entry exists → use it.
2. Missing → use CSV `team_1` / `team_2` placeholder verbatim.
3. UI flag (`teamsResolved`) controls styling.

## Why this design

- **No schema migration** when feature lands. `teams` field shape unchanged.
- **CSV stays source of truth** for schedule. Overlay is supplementary.
- **Idempotent**: resolution file fully replaceable, no merge logic.
- **Vendor-swappable**: overlay shape decoupled from Wikidata. If Wikidata fails, swap to balldontlie / API-Football with same output shape.

## Open questions (defer)

- Run resolution at build time (commit `team-resolutions.json`) vs runtime fetch with edge cache?
- Should `Match.teams` become objects (`{ raw: string, resolved: string | null }`) for clarity?
- Wikidata team naming consistency — does it use "South Korea" or "Korea Republic"?
- Multi-language team labels (i18n future)?

## Integration touchpoints (already reserved in main spec)

- `matches.teams: [string, string]` — no shape change needed.
- `lib/data.ts` loader — add `applyResolutions()` step before cache.
- `Match` type — add `teamsResolved: boolean` flag (additive, non-breaking).

Nothing else moves.
