import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImpactBadge } from "@/components/ImpactBadge";

describe("ImpactBadge", () => {
  it.each([
    [1, "Low"],
    [2, "Medium"],
    [3, "High"],
  ] as const)("renders %s as %s", (score, label) => {
    render(<ImpactBadge score={score} reason="test" />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("shows tooltip on click (mobile behavior)", async () => {
    const user = userEvent.setup();
    render(<ImpactBadge score={3} reason="80k stadium, knockout" details="Complex calculation" />);
    
    const badge = screen.getByText("High").closest("span");
    expect(badge).toBeInTheDocument();
    
    // Tooltip should not be visible initially
    expect(screen.queryByRole("tooltip")).toHaveClass("opacity-0");
    
    // Click to show tooltip
    await user.click(badge!);
    
    // Tooltip should become visible
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-100");
    });
  });

  it("combines reason and details in tooltip", async () => {
    const user = userEvent.setup();
    const reason = "High capacity stadium";
    const details = "80k attendees\nPeak: 5000 veh/hr";
    
    render(<ImpactBadge score={3} reason={reason} details={details} />);
    
    const badge = screen.getByText("High").closest("span");
    await user.click(badge!);
    
    await waitFor(() => {
      const tooltip = screen.getByRole("tooltip");
      expect(tooltip.textContent).toContain(reason);
      expect(tooltip.textContent).toContain("80k attendees");
      expect(tooltip.textContent).toContain("Peak: 5000 veh/hr");
    });
  });

  it("renders with cursor-pointer class to indicate interactivity", () => {
    const { container } = render(<ImpactBadge score={2} reason="test" />);
    const badge = container.querySelector("span[class*='cursor-pointer']");
    expect(badge).toBeInTheDocument();
  });

  it("hides tooltip when clicking outside on mobile", async () => {
    const user = userEvent.setup();
    const { container } = render(<ImpactBadge score={1} reason="test" details="details" />);
    
    const badge = screen.getByText("Low").closest("span");
    await user.click(badge!);
    
    // Tooltip visible
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-100");
    });
    
    // Click outside to hide
    await user.click(container);
    
    // Tooltip should be hidden
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-0");
    });
  });
});
