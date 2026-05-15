"use client";

import dynamic from "next/dynamic";
import type { Match } from "@/lib/data";

const MatchMap = dynamic(() => import("./MatchMap").then((m) => m.MatchMap), {
  ssr: false,
  loading: () => <div className="h-[560px] w-full border border-rule bg-rule/30" />,
});

export function MatchMapClient({ matches }: { matches: Match[] }) {
  return (
    <div className="w-full overflow-x-hidden">
      <MatchMap matches={matches} />
    </div>
  );
}
