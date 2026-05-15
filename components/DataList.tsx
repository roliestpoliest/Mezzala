import type { Key, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type DataColumn = {
  id: string;
  label: ReactNode;
  headerClassName?: string;
  cellClassName?: string;
};

type DataRow = {
  key: Key;
  href?: string;
  mobile: ReactNode;
  cells: ReactNode[];
  rowClassName?: string;
};

type Props = {
  columns: DataColumn[];
  rows: DataRow[];
  gridClassName: string;
  wrapperClassName?: string;
  headerClassName?: string;
  rowClassName?: string;
};

export function DataList({
  columns,
  rows,
  gridClassName,
  wrapperClassName,
  headerClassName,
  rowClassName,
}: Props) {
  const baseRowClassName = cn(
    "block border-b border-rule py-5 text-ink lg:grid lg:items-center lg:gap-4",
    gridClassName,
    rowClassName,
  );

  return (
    <div className={cn("overflow-hidden border-t-2 border-ink", wrapperClassName)}>
      <div
        className={cn(
          "hidden items-center border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted lg:grid",
          gridClassName,
          headerClassName,
        )}
      >
        {columns.map((column) => (
          <div key={column.id} className={column.headerClassName}>
            {column.label}
          </div>
        ))}
      </div>

      {rows.map((row) => {
        const content = (
          <>
            <div className="lg:hidden">{row.mobile}</div>
            {columns.map((column, index) => (
              <div key={column.id} className={cn("hidden lg:block", column.cellClassName)}>
                {row.cells[index]}
              </div>
            ))}
          </>
        );

        if (row.href) {
          return (
            <Link
              key={row.key}
              href={row.href}
              className={cn(baseRowClassName, "hover:bg-rule/40", row.rowClassName)}
            >
              {content}
            </Link>
          );
        }

        return (
          <div key={row.key} className={cn(baseRowClassName, row.rowClassName)}>
            {content}
          </div>
        );
      })}
    </div>
  );
}