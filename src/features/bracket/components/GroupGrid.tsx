// src/features/bracket/components/GroupGrid.tsx
import type { Match } from "@/lib/data";
import { buildGroupStandings } from "@/features/bracket/utils/group-standings";
import { GroupTable } from "./GroupTable";

export function GroupGrid({ matches }: { matches: Match[] }) {
  const groups = buildGroupStandings(matches);

  // 2 columns on phones, scaling up to all 12 across two rows of six on desktop.
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {groups.map((g) => (
        <GroupTable key={g.slug} group={g} />
      ))}
    </div>
  );
}
