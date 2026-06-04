import { describe, expect, it } from "vitest";
import { resolveBackLink } from "@/features/match/utils/back-link";
import { getMatches } from "@/lib/data";

describe("resolveBackLink", () => {
  const matches = getMatches();
  const citySlug = matches[0].stadium.metro.slug;
  const cityName = matches[0].stadium.metro.name;

  it("points to the bracket when from=bracket", () => {
    expect(resolveBackLink("bracket", matches)).toEqual({
      href: "/bracket",
      label: "Back to bracket",
    });
  });

  it("points to a city page when from is a known metro slug", () => {
    expect(resolveBackLink(citySlug, matches)).toEqual({
      href: `/city/${citySlug}`,
      label: `Back to ${cityName}`,
    });
  });

  it("falls back to the schedule when from is missing", () => {
    expect(resolveBackLink(undefined, matches)).toEqual({
      href: "/",
      label: "Back to schedule",
    });
  });

  it("falls back to the schedule when from is unknown", () => {
    expect(resolveBackLink("not-a-real-slug", matches)).toEqual({
      href: "/",
      label: "Back to schedule",
    });
  });
});
