import { DataViewSkeleton } from "@/components/DataView";
import { cityColumns } from "@/components/DataView/columns/cityColumns";
import type { ColumnDef } from "@tanstack/react-table";

export default function Loading() {
  return <DataViewSkeleton columns={cityColumns as unknown as ColumnDef<unknown>[]} rows={12} />;
}
