import { describe, expect, it } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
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

  it("shows tooltip on hover", async () => {
    const user = userEvent.setup();
    render(<ImpactBadge score={3} reason="80k stadium, knockout" details="Complex" />);

    const wrapper = screen.getByText("High").closest("span")!.parentElement!;
    expect(screen.getByRole("tooltip")).toHaveClass("opacity-0");

    await user.hover(wrapper);
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-100");
    });
  });

  it("combines reason and details in tooltip", async () => {
    const user = userEvent.setup();
    const reason = "High capacity stadium";
    const details = "80k attendees\nPeak: 5000 veh/hr";

    render(<ImpactBadge score={3} reason={reason} details={details} />);
    const wrapper = screen.getByText("High").closest("span")!.parentElement!;
    await user.hover(wrapper);

    await waitFor(() => {
      const tooltip = screen.getByRole("tooltip");
      expect(tooltip.textContent).toContain(reason);
      expect(tooltip.textContent).toContain("80k attendees");
      expect(tooltip.textContent).toContain("Peak: 5000 veh/hr");
    });
  });

  it("renders with cursor-default class (not click-triggered)", () => {
    const { container } = render(<ImpactBadge score={2} reason="test" />);
    const badge = container.querySelector("span[class*='cursor-default']");
    expect(badge).toBeInTheDocument();
  });

  it("dismisses tooltip on data-table:dismiss-tooltips event", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div data-data-table>
        <ImpactBadge score={1} reason="r" details="d" />
      </div>,
    );

    const wrapper = screen.getByText("Low").closest("span")!.parentElement!;
    await user.hover(wrapper);
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-100");
    });

    act(() => {
      container
        .querySelector("[data-data-table]")
        ?.dispatchEvent(new CustomEvent("data-table:dismiss-tooltips", { bubbles: false }));
    });

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toHaveClass("opacity-0");
    });
  });
});
