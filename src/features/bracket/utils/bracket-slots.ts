// src/features/bracket/utils/bracket-slots.ts
import type { Match } from "@/lib/data";

export type BracketHalf = {
  r32: Match[];
  r16: Match[];
  qf: Match[];
  sf: Match[];
};

export type Bracket = {
  left: BracketHalf;
  right: BracketHalf;
  final: Match;
  thirdPlace: Match;
};

export type Line = { x1: number; y1: number; x2: number; y2: number };

function bySlot(matches: Match[], stageId: number): Match[] {
  return matches
    .filter((m) => m.stage.id === stageId)
    .sort((a, b) => (a.bracketSlot ?? 0) - (b.bracketSlot ?? 0));
}

export function buildBracket(matches: Match[]): Bracket {
  const r32 = bySlot(matches, 13);
  const r16 = bySlot(matches, 14);
  const qf  = bySlot(matches, 15);
  const sf  = bySlot(matches, 16);
  const tp  = bySlot(matches, 17);
  const fin = bySlot(matches, 18);

  return {
    left: {
      r32: r32.slice(0, 8),
      r16: r16.slice(0, 4),
      qf:  qf.slice(0, 2),
      sf:  sf.slice(0, 1),
    },
    right: {
      r32: r32.slice(8),
      r16: r16.slice(4),
      qf:  qf.slice(2),
      sf:  sf.slice(1),
    },
    final:      fin[0],
    thirdPlace: tp[0],
  };
}

/**
 * Compute SVG line coordinates for a bracket connector strip.
 *
 * @param fromN  Number of matches in the "far" column (more matches, farther from center).
 * @param toN    Number of matches in the "near" column (fewer matches, closer to center).
 *               Must satisfy fromN === 2 * toN.
 * @param h      Height of the connector strip in px (must match bracket column height).
 * @param w      Width of the connector strip in px.
 * @param reverse If true, far column is on the right (right-half connectors).
 */
export function bracketConnectorLines(
  fromN: number,
  toN: number,
  h: number,
  w: number,
  reverse = false,
): Line[] {
  const fromSlot = h / fromN;
  const toSlot   = h / toN;
  const pivot    = w / 2;
  const fromX    = reverse ? w : 0;
  const toX      = reverse ? 0 : w;

  const lines: Line[] = [];
  for (let i = 0; i < toN; i++) {
    const y1 = (2 * i + 0.5) * fromSlot;   // top from-card center
    const y2 = (2 * i + 1.5) * fromSlot;   // bottom from-card center
    const ym = (i + 0.5) * toSlot;          // to-card center
    lines.push({ x1: fromX, y1, x2: pivot, y2: y1 });
    lines.push({ x1: fromX, y1: y2, x2: pivot, y2: y2 });
    lines.push({ x1: pivot, y1, x2: pivot, y2: y2 });
    lines.push({ x1: pivot, y1: ym, x2: toX, y2: ym });
  }
  return lines;
}
