// src/tests/bracket-slots.test.ts
import { describe, expect, it } from "vitest";
import { buildBracket, bracketConnectorLines } from "@/features/bracket/utils/bracket-slots";
import type { Match } from "@/lib/data";
import { getMatches } from "@/lib/data";

describe("buildBracket", () => {
  const matches = getMatches();
  const bracket = buildBracket(matches);

  it("left half has 8 R32 matches", () => {
    expect(bracket.left.r32).toHaveLength(8);
  });
  it("right half has 8 R32 matches", () => {
    expect(bracket.right.r32).toHaveLength(8);
  });
  it("left half has 4 R16 matches", () => {
    expect(bracket.left.r16).toHaveLength(4);
  });
  it("right half has 4 R16 matches", () => {
    expect(bracket.right.r16).toHaveLength(4);
  });
  it("left half has 2 QF matches", () => {
    expect(bracket.left.qf).toHaveLength(2);
  });
  it("right half has 2 QF matches", () => {
    expect(bracket.right.qf).toHaveLength(2);
  });
  it("left half has 1 SF match", () => {
    expect(bracket.left.sf).toHaveLength(1);
  });
  it("right half has 1 SF match", () => {
    expect(bracket.right.sf).toHaveLength(1);
  });
  it("final and thirdPlace are single matches", () => {
    expect(bracket.final.stage.id).toBe(18);
    expect(bracket.thirdPlace.stage.id).toBe(17);
  });
  it("left and right R32 halves match the official draw", () => {
    // Official left half: M73 M74 M75 M77 M81 M82 M83 M84 (slots 1–8)
    // Official right half: M76 M78 M79 M80 M85 M86 M87 M88 (slots 9–16)
    const leftIds = new Set(bracket.left.r32.map((m) => m.id));
    const rightIds = new Set(bracket.right.r32.map((m) => m.id));
    expect([...leftIds].sort((a, b) => a - b)).toEqual([73, 74, 75, 77, 81, 82, 83, 84]);
    expect([...rightIds].sort((a, b) => a - b)).toEqual([76, 78, 79, 80, 85, 86, 87, 88]);
  });
});

describe("bracketConnectorLines", () => {
  it("generates 4 lines per pair — 16 lines for R32→R16", () => {
    const lines = bracketConnectorLines(8, 4, 720, 24);
    expect(lines).toHaveLength(16);
  });

  it("first pair: from-stubs at y=45,135, to-stub at y=90 (left side)", () => {
    const lines = bracketConnectorLines(8, 4, 720, 24);
    // pair 0: lines[0..3]
    expect(lines[0]).toEqual({ x1: 0, y1: 45, x2: 12, y2: 45 });
    expect(lines[1]).toEqual({ x1: 0, y1: 135, x2: 12, y2: 135 });
    expect(lines[2]).toEqual({ x1: 12, y1: 45, x2: 12, y2: 135 });
    expect(lines[3]).toEqual({ x1: 12, y1: 90, x2: 24, y2: 90 });
  });

  it("reverse=true mirrors x-coordinates (right side)", () => {
    const lines = bracketConnectorLines(8, 4, 720, 24, true);
    expect(lines[0]).toEqual({ x1: 24, y1: 45, x2: 12, y2: 45 });
    expect(lines[3]).toEqual({ x1: 12, y1: 90, x2: 0, y2: 90 });
  });

  it("8 lines for R16→QF", () => {
    expect(bracketConnectorLines(4, 2, 720, 24)).toHaveLength(8);
  });

  it("4 lines for QF→SF", () => {
    expect(bracketConnectorLines(2, 1, 720, 24)).toHaveLength(4);
  });
});
