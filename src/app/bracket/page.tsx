// src/app/bracket/page.tsx
import { BracketTree } from "@/features/bracket/components/BracketTree";
import { GroupGrid } from "@/features/bracket/components/GroupGrid";
import { getMatches } from "@/lib/data";

export const metadata = { title: "Knockout Bracket — Mezzala" };

export default function BracketPage() {
  const matches = getMatches();
  return (
    <main className="w-full overflow-x-clip">
      <div className="mx-auto w-full max-w-cap">
        {/* Hero */}
        <div className="border-b border-rule px-5 pb-8 pt-12 md:px-8 xl:px-16">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-cobalt">
            June 28 – July 19, 2026 · 32 Knockout Matches
          </p>
          <h1 className="font-display text-5xl font-bold leading-none tracking-tight md:text-6xl">
            Knockout
            <br />
            Bracket
          </h1>
        </div>

        {/* Bracket tree */}
        <BracketTree matches={matches} />

        {/* Group standings */}
        <div className="px-5 py-12 md:px-8 xl:px-16">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-cobalt">
            June 11 – June 27, 2026
          </p>
          <h2 className="mb-8 font-display text-3xl font-bold tracking-tight">
            Group Stage Standings
          </h2>
          <GroupGrid matches={matches} />
        </div>
      </div>
    </main>
  );
}
