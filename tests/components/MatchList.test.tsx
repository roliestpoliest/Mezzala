import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MatchList } from "@/components/MatchList";
import type { Match } from "@/lib/data";

function makeMatches(n: number): Match[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    date: `2026-06-${String((i % 28) + 1).padStart(2, "0")}`,
    kickoffLocal: "12:00",
    tz: "America/Los_Angeles",
    hostCity: "Inglewood",
    nearestMajorCity: "Los Angeles",
    state: "CA",
    country: "USA",
    stadium: "SoFi Stadium",
    teams: [`Team A${i}`, `Team B${i}`],
    stage: "Group A",
    windows: { arrival: "09:00", gatesOpen: "10:00", end: "14:00", egressClear: "15:00" },
    capacity: 70_000,
    lat: 0,
    lng: 0,
    impactScore: 2,
    impactReason: "test",
  }));
}

describe("MatchList", () => {
  it("renders empty state when no matches", () => {
    render(<MatchList matches={[]} />);
    expect(screen.getByText(/no matches/i)).toBeInTheDocument();
  });

  it("collapses to first 8 by default and expands on click", async () => {
    const user = userEvent.setup();
    render(<MatchList matches={makeMatches(20)} />);
    expect(screen.getAllByText(/^Team A\d+ vs Team B\d+$/).length).toBe(8);
    expect(screen.getByText(/Show all 20/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Show all 20/ }));
    expect(screen.getAllByText(/^Team A\d+ vs Team B\d+$/).length).toBe(20);
    expect(screen.getByText(/Show less/)).toBeInTheDocument();
  });

  it("shows all rows without toggle when collapsible=false", () => {
    render(<MatchList matches={makeMatches(20)} collapsible={false} />);
    expect(screen.getAllByText(/^Team A\d+ vs Team B\d+$/).length).toBe(20);
    expect(screen.queryByText(/Show all/)).not.toBeInTheDocument();
  });

  it("shows no toggle when matches under threshold", () => {
    render(<MatchList matches={makeMatches(5)} />);
    expect(screen.queryByText(/Show all/)).not.toBeInTheDocument();
  });
});
