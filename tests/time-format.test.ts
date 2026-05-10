import { describe, expect, it } from "vitest";
import { convertTime } from "@/lib/time-format-context";

describe("convertTime", () => {
  describe("24h format (passthrough)", () => {
    it("returns time unchanged in 24h format", () => {
      expect(convertTime("14:30", "24h")).toBe("14:30");
      expect(convertTime("09:00", "24h")).toBe("09:00");
      expect(convertTime("23:59", "24h")).toBe("23:59");
    });
  });

  describe("12h format conversions", () => {
    it("converts midnight correctly", () => {
      expect(convertTime("00:00", "12h")).toBe("12:00 AM");
      expect(convertTime("00:30", "12h")).toBe("12:30 AM");
    });

    it("converts morning times correctly", () => {
      expect(convertTime("08:00", "12h")).toBe("8:00 AM");
      expect(convertTime("09:15", "12h")).toBe("9:15 AM");
    });

    it("converts before noon correctly", () => {
      expect(convertTime("11:00", "12h")).toBe("11:00 AM");
      expect(convertTime("11:59", "12h")).toBe("11:59 AM");
    });

    it("converts noon correctly", () => {
      expect(convertTime("12:00", "12h")).toBe("12:00 PM");
      expect(convertTime("12:30", "12h")).toBe("12:30 PM");
    });

    it("converts afternoon times correctly", () => {
      expect(convertTime("13:00", "12h")).toBe("1:00 PM");
      expect(convertTime("14:30", "12h")).toBe("2:30 PM");
      expect(convertTime("18:00", "12h")).toBe("6:00 PM");
    });

    it("converts evening times correctly", () => {
      expect(convertTime("20:00", "12h")).toBe("8:00 PM");
      expect(convertTime("21:45", "12h")).toBe("9:45 PM");
    });

    it("converts late night times correctly", () => {
      expect(convertTime("23:00", "12h")).toBe("11:00 PM");
      expect(convertTime("23:59", "12h")).toBe("11:59 PM");
    });
  });

  describe("time formatting", () => {
    it("pads minutes with leading zero", () => {
      expect(convertTime("14:05", "12h")).toBe("2:05 PM");
      expect(convertTime("09:01", "12h")).toBe("9:01 AM");
    });

    it("removes leading zero from single-digit hours", () => {
      expect(convertTime("09:00", "12h")).toBe("9:00 AM");
      expect(convertTime("13:00", "12h")).toBe("1:00 PM");
    });

    it("maintains double-digit hours correctly", () => {
      expect(convertTime("10:00", "12h")).toBe("10:00 AM");
      expect(convertTime("22:00", "12h")).toBe("10:00 PM");
    });
  });
});
