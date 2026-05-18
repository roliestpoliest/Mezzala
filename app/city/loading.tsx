import { DataView } from "@/components/DataView";
import { cityColumns } from "@/components/DataView/columns/cityColumns";
import type { ColumnDef } from "@tanstack/react-table";

export default function Loading() {
  return <DataView.Skeleton columns={cityColumns as unknown as ColumnDef<unknown>[]} rows={12} />;
}
