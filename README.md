# Midfielders

World Cup 2026 traffic planner. Public Next.js app that surfaces the days,
times, and impact windows of all 104 matches so you can plan when to work
from home or skip travel through host cities.

## Quick start

```bash
pnpm install
pnpm data:import   # CSV → data/matches.json (one-shot, then commit)
pnpm dev
```

Open http://localhost:3000.

## Scripts

- `dev` — Next.js dev server
- `build` / `start` — production build + serve
- `typecheck` — strict TS check
- `test` / `test:watch` — Vitest
- `data:import` — parse `world_cup_2026_schedule.csv` into `data/matches.json`

## Source of truth

`data/matches.json` and `data/venues.json`, both Zod-validated at module
load. The CSV is the import format only — once converted, edits happen as
JSON PRs.

## Stack

Next.js (App Router) · TypeScript · Tailwind · TanStack Query · Leaflet ·
Zod · Vitest. Hosted on Vercel.
