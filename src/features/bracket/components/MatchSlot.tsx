import Link from "next/link";
import type { Match } from "@/lib/data";
import { formatSeed } from "../utils/seed-label";

function TeamRow({ name }: { name: string }) {
  const { label, isTbd } = formatSeed(name);
  return (
    <div
      className={[
        "truncate border-b border-rule px-2 py-[5px] text-[11px] font-medium leading-[14px]",
        isTbd ? "italic text-[#BBBBBB]" : "text-muted",
      ].join(" ")}
    >
      {label}
    </div>
  );
}

export function MatchSlot({ match }: { match: Match }) {
  const [t1, t2] = match.teams;
  const date = new Date(match.date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const venue = match.stadium.name.split(" ").slice(0, 2).join(" "); // "MetLife Stadium" → "MetLife"

  return (
    <Link
      href={`/match/${match.id}?from=bracket`}
      className="block w-[108px] flex-shrink-0 border border-rule bg-white hover:border-ink"
    >
      <TeamRow name={t1} />
      <TeamRow name={t2} />
      <div className="px-2 py-1 text-[10px] leading-[13px] text-[#AAAAAA]">
        {date} · {venue}
      </div>
    </Link>
  );
}
