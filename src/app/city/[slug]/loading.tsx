import { DataViewSkeleton } from "@/components/DataView";
import { matchColumns } from "@/features/match/columns/matchColumns";
import type { ColumnDef } from "@tanstack/react-table";

export default function Loading() {
  return (
    <main className="w-full overflow-x-clip">
      <DataViewSkeleton columns={matchColumns as unknown as ColumnDef<unknown>[]} rows={8} />
    </main>
  );
}
