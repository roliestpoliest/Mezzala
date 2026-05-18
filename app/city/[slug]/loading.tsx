import { DataView } from "@/components/DataView";
import { matchColumns } from "@/components/DataView/columns/matchColumns";
import type { ColumnDef } from "@tanstack/react-table";

export default function Loading() {
  return <DataView.Skeleton columns={matchColumns as unknown as ColumnDef<unknown>[]} rows={8} />;
}
