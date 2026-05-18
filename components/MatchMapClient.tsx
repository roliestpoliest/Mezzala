"use client";

import dynamic from "next/dynamic";
import type { Match } from "@/lib/data";

const MatchMap = dynamic(() => import("./MatchMap").then((m) => m.MatchMap), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full border border-rule bg-rule/30 md:h-[560px]" />,
});

export function MatchMapClient({ matches }: { matches: Match[] }) {
  return (
    <div className="w-full overflow-x-clip">
      <MatchMap matches={matches} />
    </div>
  );
}
