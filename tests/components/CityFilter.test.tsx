import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CityFilter } from "@/components/CityFilter";
import type { MetroSummary } from "@/lib/metros";

const CITIES: MetroSummary[] = [
  { id: 1, name: "Atlanta", code: "ATL", slug: "atlanta", country: "USA", state: "GA", matchCount: 3 },
  { id: 2, name: "Boston", code: "BOS", slug: "boston", country: "USA", state: "MA", matchCount: 2 },
  { id: 3, name: "Chicago", code: "CHI", slug: "chicago", country: "USA", state: "IL", matchCount: 4 },
];

describe("CityFilter", () => {
  it("shows 'All cities' when value is null", () => {
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: /all cities/i })).toBeInTheDocument();
  });

  it("shows selected city name when value is a slug", () => {
    render(<CityFilter cities={CITIES} value="atlanta" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: /atlanta/i })).toBeInTheDocument();
  });

  it("dropdown is closed initially", () => {
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("opens dropdown on trigger click", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
  });

  it("closes dropdown on second trigger click", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: /all cities/i });
    await user.click(trigger);
    await user.click(trigger);
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("calls onChange synchronously with slug when city selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value={null} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.click(screen.getByRole("button", { name: "Atlanta" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("atlanta");
  });

  it("calls onChange with null when 'All cities' selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CityFilter cities={CITIES} value="atlanta" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /atlanta/i }));
    await user.click(screen.getByRole("button", { name: /^all cities$/i }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("closes dropdown after selecting a city", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.click(screen.getByRole("button", { name: "Atlanta" }));
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("filters city list by search query", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.type(screen.getByPlaceholderText(/search cities/i), "bos");
    expect(screen.getByRole("button", { name: "Boston" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atlanta" })).not.toBeInTheDocument();
  });

  it("shows 'No cities found' when search has no matches", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.type(screen.getByPlaceholderText(/search cities/i), "zzz");
    expect(screen.getByText(/no cities found/i)).toBeInTheDocument();
  });

  it("closes on Escape key", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByPlaceholderText(/search cities/i)).not.toBeInTheDocument();
  });

  it("resets search query after closing", async () => {
    const user = userEvent.setup();
    render(<CityFilter cities={CITIES} value={null} onChange={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.type(screen.getByPlaceholderText(/search cities/i), "bos");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    expect(screen.getByRole("button", { name: "Atlanta" })).toBeInTheDocument();
  });

  it("can open the filter again immediately after closing (no freeze)", async () => {
    const user = userEvent.setup();
    // Use a stateful wrapper so the trigger label updates after each selection,
    // replicating the All→City→All→open sequence that caused the Radix freeze.
    function Wrapper() {
      const [val, setVal] = useState<string | null>(null);
      return <CityFilter cities={CITIES} value={val} onChange={setVal} />;
    }
    const { useState: _useState } = await import("react");
    const ReactModule = await import("react");
    const { useState } = ReactModule;
    render(<Wrapper />);

    // All → Atlanta
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    await user.click(screen.getByRole("button", { name: "Atlanta" }));
    // trigger now shows "Atlanta" → open → pick All cities
    await user.click(screen.getByRole("button", { name: /atlanta/i }));
    await user.click(screen.getByRole("button", { name: /^all cities$/i }));
    // trigger now shows "All cities" again → must be able to open
    await user.click(screen.getByRole("button", { name: /all cities/i }));
    expect(screen.getByPlaceholderText(/search cities/i)).toBeInTheDocument();
  });
});
