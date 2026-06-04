// src/features/bracket/utils/group-standings.ts
import type { Match } from "@/lib/data";

export type TeamRow = {
  team: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gd: number;
  pts: number;
};

export type GroupStanding = {
  name: string;
  slug: string;
  teams: TeamRow[];
};

export function buildGroupStandings(matches: Match[]): GroupStanding[] {
  const groupMatches = matches.filter((m) => m.stage.id >= 1 && m.stage.id <= 12);

  const byStage = new Map<number, Match[]>();
  for (const m of groupMatches) {
    const arr = byStage.get(m.stage.id) ?? [];
    arr.push(m);
    byStage.set(m.stage.id, arr);
  }

  return [...byStage.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, stageMatches]) => {
      const { name, slug } = stageMatches[0].stage;
      const teamSet = new Set<string>();
      for (const m of stageMatches) {
        teamSet.add(m.teams[0]);
        teamSet.add(m.teams[1]);
      }
      return {
        name,
        slug,
        teams: [...teamSet].map((team) => ({
          team,
          p: 0,
          w: 0,
          d: 0,
          l: 0,
          gd: 0,
          pts: 0,
        })),
      };
    });
}
