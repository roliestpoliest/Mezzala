import { describe, expect, it } from "vitest";
import { tzLabel, formatLongDate, formatShortDate, dayOfWeek, isWeekend } from "@/features/match/utils/time";

describe("tzLabel", () => {
  it("returns abbreviation for known timezone", () => {
    expect(tzLabel("America/New_York")).toBe("ET");
    expect(tzLabel("America/Chicago")).toBe("CT");
    expect(tzLabel("America/Denver")).toBe("MT");
    expect(tzLabel("America/Los_Angeles")).toBe("PT");
  });

  it("returns original string for unknown timezone", () => {
    expect(tzLabel("Europe/London")).toBe("Europe/London");
    expect(tzLabel("Asia/Tokyo")).toBe("Asia/Tokyo");
  });

  it("handles Mexico City timezone", () => {
    expect(tzLabel("America/Mexico_City")).toBe("CT");
  });

  it("handles Canada Halifax timezone", () => {
    expect(tzLabel("America/Halifax")).toBe("AT");
  });
});

describe("formatLongDate", () => {
  it("formats date with full names", () => {
    const result = formatLongDate("2026-06-12");
    expect(result).toMatch(/Friday.*Jun.*12.*2026/);
  });

  it("formats January date correctly", () => {
    const result = formatLongDate("2026-01-15");
    expect(result).toMatch(/Thursday.*Jan.*15.*2026/);
  });

  it("formats December date correctly", () => {
    const result = formatLongDate("2026-12-25");
    expect(result).toMatch(/Friday.*Dec.*25.*2026/);
  });
});


describe("isWeekend", () => {
  it("returns true for saturday and sunday", () => {
    expect(isWeekend("2026-06-13")).toBe(true);
    expect(isWeekend("2026-06-14")).toBe(true);
  });

  it("returns false for weekdays", () => {
    expect(isWeekend("2026-06-12")).toBe(false);
    expect(isWeekend("2026-06-15")).toBe(false);
  });
});
