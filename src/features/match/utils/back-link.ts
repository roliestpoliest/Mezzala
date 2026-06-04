import type { Match } from "@/lib/data";
import { metroBySlug } from "@/features/city/utils/metros";

export type BackLink = { href: string; label: string };

/**
 * Resolve the match-detail breadcrumb from the `?from=` query param so it points
 * back to wherever the user came from, instead of always the schedule.
 *
 * - `"bracket"`        → the knockout bracket page
 * - a city metro slug  → that city page (e.g. `?from=los-angeles`)
 * - missing/unknown    → the schedule (home)
 */
export function resolveBackLink(from: string | undefined, matches: Match[]): BackLink {
  if (from === "bracket") {
    return { href: "/bracket", label: "Back to bracket" };
  }
  const city = from ? metroBySlug(matches, from) : undefined;
  if (city) {
    return { href: `/city/${city.slug}`, label: `Back to ${city.name}` };
  }
  return { href: "/", label: "Back to schedule" };
}
