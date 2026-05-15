import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MatchList } from "@/components/MatchList";
import { TimeFormatProvider } from "@/lib/time-format-context";
import type { Match, Metro, Stadium, Stage } from "@/lib/data";

const metro: Metro = {
  id: 1,
  name: "Los Angeles",
  slug: "los-angeles",
  code: "LA",
  country: "USA",
  state: "CA",
  timezone: "America/Los_Angeles",
};

const stadium: Stadium = {
  id: 1,
  name: "SoFi Stadium",
  slug: "sofi-stadium",
  metroId: metro.id,
  city: "Inglewood",
  capacity: 70_000,
  coordinates: { lat: 0, lng: 0 },
  accessibility: {
    nearestRailM: 1000,
    railLinesWithin1km: 1,
    nearestHighwayM: 600,
    highwayCorridors: 2,
  },
  metro,
};

const stage: Stage = {
  id: 1,
  name: "Group A",
  slug: "group-a",
  code: "GA",
  type: "Group",
};

function makeMatches(n: number): Match[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    date: `2026-06-${String((i % 28) + 1).padStart(2, "0")}`,
    kickoffLocal: "12:00",
    stadiumId: stadium.id,
    stageId: stage.id,
    teams: [`Team A${i}`, `Team B${i}`],
    windows: { arrival: "09:00", gatesOpen: "10:00", end: "14:00", egressClear: "15:00" },
    stadium,
    stage,
    impactScore: 2,
    impactReason: "test",
    impactDetails: "Test impact details",
  }));
}

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <TimeFormatProvider>{children}</TimeFormatProvider>
);

describe("MatchList", () => {
  it("renders empty state when no matches", () => {
    render(
      <Wrapper>
        <MatchList matches={[]} />
      </Wrapper>,
    );
    expect(screen.getByText(/no matches/i)).toBeInTheDocument();
  });

  it("collapses to first 8 by default and expands on click", async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <MatchList matches={makeMatches(20)} />
      </Wrapper>,
    );
    expect(screen.getAllByText(/Team A/).length).toBe(8);
    expect(screen.getByText(/Show all 20/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Show all 20/ }));
    await waitFor(() => {
      expect(screen.getAllByText(/Team A/).length).toBe(20);
    });
    expect(screen.getByText(/Show less/)).toBeInTheDocument();
  });

  it("shows all rows without toggle when collapsible=false", () => {
    render(
      <Wrapper>
        <MatchList matches={makeMatches(20)} collapsible={false} />
      </Wrapper>,
    );
    expect(screen.getAllByText(/Team A/).length).toBe(20);
    expect(screen.queryByText(/Show all/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Inglewood, CA/).length).toBeGreaterThan(0);
  });

  it("shows no toggle when matches under threshold", () => {
    render(
      <Wrapper>
        <MatchList matches={makeMatches(5)} />
      </Wrapper>,
    );
    expect(screen.queryByText(/Show all/)).not.toBeInTheDocument();
  });
});
