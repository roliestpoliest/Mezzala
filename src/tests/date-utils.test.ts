import { describe, expect, it } from "vitest";
import { todayLocal } from "@/lib/date-utils";

describe("todayLocal", () => {
  it("returns a YYYY-MM-DD formatted string", () => {
    expect(todayLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("matches the current local date", () => {
    const d = new Date();
    const expected = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
    expect(todayLocal()).toBe(expected);
  });

  it("zero-pads single-digit months and days", () => {
    const result = todayLocal();
    const parts = result.split("-");
    expect(parts[1]).toHaveLength(2);
    expect(parts[2]).toHaveLength(2);
  });
});
