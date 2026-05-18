import { describe, expect, it } from "vitest";
import { toSlug } from "@/features/city/utils/slug";

describe("toSlug", () => {
  it("converts simple city names to lowercase", () => {
    expect(toSlug("Toronto")).toBe("toronto");
    expect(toSlug("ATLANTA")).toBe("atlanta");
  });

  it("replaces spaces with hyphens", () => {
    expect(toSlug("Los Angeles")).toBe("los-angeles");
    expect(toSlug("New York")).toBe("new-york");
    expect(toSlug("Mexico City")).toBe("mexico-city");
  });

  it("handles multiple spaces", () => {
    expect(toSlug("San Francisco Bay")).toBe("san-francisco-bay");
  });

  it("removes special characters", () => {
    expect(toSlug("São Paulo")).toBe("sao-paulo");
    expect(toSlug("San José")).toBe("san-jose");
  });

  it("handles hyphenated names", () => {
    expect(toSlug("Dallas-Fort Worth")).toBe("dallas-fort-worth");
  });

  it("removes leading and trailing hyphens", () => {
    expect(toSlug("-Toronto-")).toBe("toronto");
    expect(toSlug("--Atlanta--")).toBe("atlanta");
  });

  it("combines consecutive special characters into single hyphen", () => {
    expect(toSlug("City--Name")).toBe("city-name");
    expect(toSlug("City...Name")).toBe("city-name");
  });

  it("handles mixed case and special characters", () => {
    expect(toSlug("Montréal")).toBe("montreal");
    expect(toSlug("SÃO PAULO")).toBe("sao-paulo");
  });

  it("handles accents from different languages", () => {
    expect(toSlug("Córdoba")).toBe("cordoba");
    expect(toSlug("Guadalajara")).toBe("guadalajara");
  });

  it("preserves numbers in slugs", () => {
    expect(toSlug("Route 66 City")).toBe("route-66-city");
  });
});
