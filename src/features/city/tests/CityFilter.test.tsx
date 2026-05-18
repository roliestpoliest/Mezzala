import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CityFilter } from "@/features/city/components/CityFilter";
import type { MetroSummary } from "@/features/city/utils/metros";

const CITIES: MetroSummary[] = [
  { id: 1, name: "Atlanta", code: "ATL", slug: "atlanta", country: "USA", state: "GA", matchCount: 3 },
  { id: 2, name: "Boston", code: "BOS", slug: "boston", country: "USA", state: "MA", matchCount: 2 },
  { id: 3, name: "Chicago", code: "CHI", slug: "chicago", country: "USA", state: "IL", matchCount: 4 },
];

// Helpers: trigger is role="button", list items are role="option"
const trigger = (name: RegExp | string) => screen.getByRole("button", { name });
const option = (name: RegExp | string) => screen.getByRole("option", { name });
const queryOption = (name: RegExp | string) => screen.queryByRole("option", { name });

describe("CityFilter", () => {
  it("shows 'All cities' when value is null", () => {
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    expect(trigger(/all cities/i)).toBeInTheDocument();
  });

  it("shows selected city name when value is a slug", () => {
    render(<CityFilter cities={CITIES} value="atlanta" onChange={vi.fn()} />);
    expect(trigger(/atlanta/i)).toBeInTheDocument();
  });

  it("dropdown is closed initially", () => {
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("opens dropdown on trigger click", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
  });

  it("closes dropdown on second trigger click", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    const btn = trigger(/all cities/i);
    await user.click(btn);
    await user.click(btn);
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("calls onChange synchronously with slug when city selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value={null} onChange={onChange} />);
    await user.click(trigger(/all cities/i));
    await user.click(option("Atlanta"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("atlanta");
  });

  it("calls onChange with null when 'All cities' option selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value="atlanta" onChange={onChange} />);
    await user.click(trigger(/atlanta/i));
    await user.click(option(/^all cities$/i));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("closes dropdown after selecting a city", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.click(option("Atlanta"));
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("filters city list by search query", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.type(screen.getByPlaceholderText(/search cities/i), "bos");
    expect(option("Boston")).toBeInTheDocument();
    expect(queryOption("Atlanta")).not.toBeInTheDocument();
  });

  it("shows 'No cities found' when search has no matches", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.type(screen.getByPlaceholderText(/search cities/i), "zzz");
    expect(screen.getByText(/no cities found/i)).toBeInTheDocument();
  });

  it("closes on Escape key", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("resets search query after closing", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.type(screen.getByPlaceholderText(/search cities/i), "bos");
    await user.keyboard("{Escape}");
    await user.click(trigger(/all cities/i));
    expect(option("Atlanta")).toBeInTheDocument();
  });

  it("highlights nothing by default when dropdown opens", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    expect(screen.getByRole("option", { name: /^all cities$/i })).toHaveAttribute("data-highlighted", "false");
  });

  it("resets highlight to first city when query is non-empty", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    await user.type(screen.getByPlaceholderText(/search cities/i), "bos");
    expect(option("Boston")).toHaveAttribute("data-highlighted", "true");
  });

  it("ArrowDown moves highlight to first option", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /^all cities$/i })).toHaveAttribute("data-highlighted", "true");
  });

  it("ArrowUp wraps from top to last option", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(trigger(/all cities/i));
    await user.keyboard("{ArrowUp}");
    expect(option("Chicago")).toHaveAttribute("data-highlighted", "true");
  });

  it("Enter selects highlighted option", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value={null} onChange={onChange} />);
    await user.click(trigger(/all cities/i));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("atlanta");
  });

  it("Enter on highlighted 'All cities' calls onChange with null", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value="atlanta" onChange={onChange} />);
    await user.click(trigger(/atlanta/i));
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("typing filter leaves single match highlighted and Enter selects it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value={null} onChange={onChange} />);
    await user.click(trigger(/all cities/i));
    await user.type(screen.getByPlaceholderText(/search cities/i), "chi");
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("chicago");
  });

  it("can open the filter again immediately after closing (no freeze)", async () => {
    const user = userEvent.setup();
    // Stateful wrapper replicates parent re-render on each selection —
    // exactly the sequence that caused the Radix freeze.
    function Wrapper() {
      const [val, setVal] = useState<string | null>(null);
      return <CityFilter cities={CITIES} value={val} onChange={setVal} />;
    }
    render(<Wrapper />);

    // All → Atlanta
    await user.click(trigger(/all cities/i));
    await user.click(option("Atlanta"));
    // trigger now shows "Atlanta" → open → pick All cities
    await user.click(trigger(/atlanta/i));
    await user.click(option(/^all cities$/i));
    // trigger now shows "All cities" again → must be openable (this was the freeze point)
    await user.click(trigger(/all cities/i));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
  });
});
