import Link from "next/link";
import type { Match } from "@/lib/data";

function Card({
  match,
  variant,
}: {
  match: Match;
  variant: "final" | "third";
}) {
  const date = new Date(match.date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const label = variant === "final" ? `Final · ${date}` : `3rd Place · ${date}`;
  const borderClass =
    variant === "final" ? "border-2 border-ink" : "border border-rule";

  return (
    <Link href={`/match/${match.id}?from=bracket`} className={`block w-[176px] bg-white ${borderClass}`}>
      <div
        className={[
          "px-3 py-2 text-[9px] font-bold uppercase tracking-widest",
          variant === "final" ? "bg-ink text-white" : "border-b border-rule text-muted",
        ].join(" ")}
      >
        {label}
      </div>
      <div className="border-b border-rule px-3 py-[9px] text-xs italic text-[#BBBBBB]">TBD</div>
      <div className="border-b border-rule px-3 py-[9px] text-xs italic text-[#BBBBBB]">TBD</div>
      <div className="bg-[#FAFAFA] px-3 py-[6px] text-[10px] text-[#9A9A9A]">
        {match.stadium.name}
      </div>
    </Link>
  );
}

export function FinalSlot({
  final,
  thirdPlace,
  height,
}: {
  final: Match;
  thirdPlace: Match;
  height: number;
}) {
  return (
    <div
      className="flex flex-shrink-0 flex-col items-center justify-center gap-5"
      style={{ width: 256, height }}
    >
      <Card match={final} variant="final" />
      <Card match={thirdPlace} variant="third" />
    </div>
  );
}
