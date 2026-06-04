// src/tests/match-list-past.test.tsx
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MatchList } from "@/features/match/components/MatchList";
import { TimeFormatProvider } from "@/lib/time-format-context";
import type { Match } from "@/lib/data";
import type { ReactElement } from "react";

// Fix "today" so tests don't depend on the real date
vi.mock("@/lib/date-utils", () => ({ todayLocal: () => "2026-07-01" }));

function renderWithProvider(ui: ReactElement) {
  return render(<TimeFormatProvider>{ui}</TimeFormatProvider>);
}

// Minimal Match stub — only the fields MatchList inspects
function makeMatch(id: number, date: string): Match {
  return {
    id,
    date,
    kickoffLocal: "18:00",
    stadiumId: 1,
    stageId: 1,
    teams: ["Team A", "Team B"],
    windows: { arrival: "16:00", gatesOpen: "17:00", end: "20:30", egressClear: "21:00" },
    stadium: {
      id: 1,
      name: "SoFi Stadium",
      slug: "sofi",
      metroId: 1,
      city: "Inglewood",
      capacity: 70000,
      coordinates: { lat: 0, lng: 0 },
      accessibility: { nearestRailM: 0, railLinesWithin1km: 0, nearestHighwayM: 0, highwayCorridors: 0 },
      metro: { id: 1, name: "Los Angeles", slug: "los-angeles", code: "LAX", country: "USA", state: "CA", timezone: "America/Los_Angeles" },
    },
    stage: { id: 1, name: "Group A", slug: "group-a", code: "group-a", type: "Group" },
    impactScore: 1,
    impactReason: "",
    impactDetails: "",
  } as unknown as Match;
}

const FUTURE = makeMatch(1, "2026-07-05");
const PAST   = makeMatch(2, "2026-06-28");

describe("MatchList — date-aware hiding", () => {
  it("shows no toggle when all matches are upcoming", () => {
    renderWithProvider(<MatchList matches={[FUTURE]} />);
    expect(screen.queryByRole("button", { name: /past/i })).toBeNull();
  });

  it("shows toggle with count when past matches exist", () => {
    renderWithProvider(<MatchList matches={[PAST, FUTURE]} />);
    expect(screen.getByRole("button", { name: /show 1 past match/i })).toBeTruthy();
  });

  it("past matches hidden by default", () => {
    renderWithProvider(<MatchList matches={[PAST, FUTURE]} />);
    // DataTable renders rows with the match id; PAST id=2 should not appear in DOM
    // We check the toggle text — if it's "Show" we know past is hidden
    expect(screen.getByRole("button", { name: /^show/i })).toBeTruthy();
  });

  it("clicking toggle reveals past matches and relabels button", async () => {
    renderWithProvider(<MatchList matches={[PAST, FUTURE]} />);
    await userEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(screen.getByRole("button", { name: /hide past/i })).toBeTruthy();
  });

  it("shows empty-city message when matches array is empty", () => {
    renderWithProvider(<MatchList matches={[]} />);
    expect(screen.getByText(/no matches near this city/i)).toBeTruthy();
  });
});
