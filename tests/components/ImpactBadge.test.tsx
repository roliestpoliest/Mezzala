import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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

  it("exposes reason via title attribute", () => {
    render(<ImpactBadge score={3} reason="80k stadium, knockout" />);
    expect(screen.getByText("High").closest("span")).toHaveAttribute(
      "title",
      "80k stadium, knockout",
    );
  });
});
