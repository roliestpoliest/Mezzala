// src/features/bracket/components/BracketTree.tsx
import { Fragment } from "react";
import type { Match } from "@/lib/data";
import { buildBracket, bracketConnectorLines, type Line } from "@/features/bracket/utils/bracket-slots";
import { MatchSlot } from "./MatchSlot";
import { FinalSlot } from "./FinalSlot";

const BRACKET_H = 720;
const COL_W     = 108;
const CONN_W    = 24;
const FINAL_W   = 256;
const SF_FINAL_LINE: Line[] = [{ x1: 0, y1: BRACKET_H / 2, x2: CONN_W, y2: BRACKET_H / 2 }];

const ROUND_LABELS = ["Round of 32", "Round of 16", "Quarter-Final", "Semi-Final"];

function BracketColumn({ matches, h }: { matches: Match[]; h: number }) {
  return (
    <div
      className="flex flex-shrink-0 flex-col"
      style={{ width: COL_W, height: h, justifyContent: "space-around" }}
    >
      {matches.map((m) => (
        <MatchSlot key={m.id} match={m} />
      ))}
    </div>
  );
}

function ConnectorSVG({ lines, h, w }: { lines: Line[]; h: number; w: number }) {
  return (
    <svg width={w} height={h} className="block flex-shrink-0">
      {lines.map((l, i) => (
        <line key={i} {...l} stroke="#BBBBBB" strokeWidth={1} />
      ))}
    </svg>
  );
}

function LabelCell({ label }: { label: string }) {
  return (
    <div
      style={{ width: COL_W }}
      className="flex h-full flex-shrink-0 items-center justify-center"
    >
      <span className="text-[9px] font-bold uppercase leading-none tracking-[0.1em] text-cobalt">
        {label}
      </span>
    </div>
  );
}

function Spacer() {
  return <div style={{ width: CONN_W }} className="flex-shrink-0" />;
}

/**
 * Round labels. The width sequence must mirror the columns row EXACTLY —
 * a connector spacer sits between every column — or labels drift from the
 * columns they describe:
 *   COL CONN COL CONN COL CONN COL CONN  FINAL  CONN COL CONN COL CONN COL CONN COL
 */
function RoundLabelsBar() {
  const rightLabels = [...ROUND_LABELS].reverse();
  return (
    <div className="flex items-center border-b border-rule bg-[#FAFAFA] px-16 py-0" style={{ height: 40 }}>
      {/* Left half: each label followed by the connector spacer (last spacer = SF→Final) */}
      {ROUND_LABELS.map((label) => (
        <Fragment key={label}>
          <LabelCell label={label} />
          <Spacer />
        </Fragment>
      ))}
      {/* Center */}
      <div
        style={{ width: FINAL_W }}
        className="flex h-full flex-shrink-0 items-center justify-center"
      >
        <span className="font-display text-sm font-bold leading-none">Final</span>
      </div>
      {/* Right half: leading connector spacer (Final→SF), then label/spacer pairs (last has no trailing spacer) */}
      <Spacer />
      {rightLabels.map((label, i) => (
        <Fragment key={`r-${label}`}>
          <LabelCell label={label} />
          {i < rightLabels.length - 1 ? <Spacer /> : null}
        </Fragment>
      ))}
    </div>
  );
}

export function BracketTree({ matches }: { matches: Match[] }) {
  const { left, right, final, thirdPlace } = buildBracket(matches);

  const r32r16 = bracketConnectorLines(8, 4, BRACKET_H, CONN_W);
  const r16qf  = bracketConnectorLines(4, 2, BRACKET_H, CONN_W);
  const qfsf   = bracketConnectorLines(2, 1, BRACKET_H, CONN_W);

  const r32r16R = bracketConnectorLines(8, 4, BRACKET_H, CONN_W, true);
  const r16qfR  = bracketConnectorLines(4, 2, BRACKET_H, CONN_W, true);
  const qfsfR   = bracketConnectorLines(2, 1, BRACKET_H, CONN_W, true);

  return (
    <div className="border-b border-rule">
      {/* Horizontal scroll wrapper for mobile — labels live INSIDE so they
          scroll in lockstep with the columns they describe. */}
      <div className="overflow-x-auto">
        <div style={{ minWidth: "max-content" }}>
          <RoundLabelsBar />
          <div
            className="flex flex-row items-start px-16"
            style={{ paddingTop: 24, paddingBottom: 24 }}
          >
            {/* ── LEFT HALF ── */}
          <BracketColumn matches={left.r32} h={BRACKET_H} />
          <ConnectorSVG lines={r32r16} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={left.r16} h={BRACKET_H} />
          <ConnectorSVG lines={r16qf} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={left.qf} h={BRACKET_H} />
          <ConnectorSVG lines={qfsf} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={left.sf} h={BRACKET_H} />
          <ConnectorSVG lines={SF_FINAL_LINE} h={BRACKET_H} w={CONN_W} />

          {/* ── CENTER ── */}
          <FinalSlot final={final} thirdPlace={thirdPlace} height={BRACKET_H} />

          {/* ── RIGHT HALF ── */}
          <ConnectorSVG lines={SF_FINAL_LINE} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={right.sf} h={BRACKET_H} />
          <ConnectorSVG lines={qfsfR} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={right.qf} h={BRACKET_H} />
          <ConnectorSVG lines={r16qfR} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={right.r16} h={BRACKET_H} />
          <ConnectorSVG lines={r32r16R} h={BRACKET_H} w={CONN_W} />
          <BracketColumn matches={right.r32} h={BRACKET_H} />
          </div>
        </div>
      </div>
    </div>
  );
}
