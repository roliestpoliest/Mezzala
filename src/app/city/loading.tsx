import { DataViewSkeleton } from "@/components/DataView";
import { cityColumns } from "@/features/city/columns/cityColumns";
import type { ColumnDef } from "@tanstack/react-table";

export default function Loading() {
  return (
    <main className="w-full overflow-x-clip">
      <DataViewSkeleton columns={cityColumns as unknown as ColumnDef<unknown>[]} rows={12} />
    </main>
  );
}
