/**
 * Format a knockout team string for display in a bracket slot.
 *
 * Group-stage seeds ("Winner Group E", "Runner-up Group A", "3rd Best A/B/C/D/F")
 * are known before the knockouts begin and are shown as abbreviated labels.
 * Match-progression seeds ("Winner Match 74", "Loser Match 101") are not yet
 * determined and render as "TBD". A resolved real team name passes through as-is.
 */
export type SeedDisplay = { label: string; isTbd: boolean };

export function formatSeed(name: string): SeedDisplay {
  if (/^(Winner|Loser) Match\b/.test(name)) {
    return { label: "TBD", isTbd: true };
  }
  const winnerGroup = /^Winner Group (.+)$/.exec(name);
  if (winnerGroup) {
    return { label: `W. Group ${winnerGroup[1]}`, isTbd: false };
  }
  const runnerGroup = /^Runner-up Group (.+)$/.exec(name);
  if (runnerGroup) {
    return { label: `R. Group ${runnerGroup[1]}`, isTbd: false };
  }
  if (name.startsWith("3rd Best")) {
    return { label: "3rd Best", isTbd: false };
  }
  return { label: name, isTbd: false };
}
