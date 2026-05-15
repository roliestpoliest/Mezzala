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
  desktopAt?: "md" | "lg" | "xl";
  wrapperClassName?: string;
  headerClassName?: string;
  rowClassName?: string;
};

export function DataList({
  columns,
  rows,
  gridClassName,
  desktopAt = "lg",
  wrapperClassName,
  headerClassName,
  rowClassName,
}: Props) {
  const desktopGridClassName =
    desktopAt === "xl"
      ? "xl:grid xl:items-center xl:gap-4"
      : desktopAt === "md"
        ? "md:grid md:items-center md:gap-4"
        : "lg:grid lg:items-center lg:gap-4";
  const headerGridClassName =
    desktopAt === "xl" ? "xl:grid" : desktopAt === "md" ? "md:grid" : "lg:grid";
  const mobileContentClassName =
    desktopAt === "xl" ? "xl:hidden" : desktopAt === "md" ? "md:hidden" : "lg:hidden";
  const desktopCellClassName =
    desktopAt === "xl" ? "hidden xl:block" : desktopAt === "md" ? "hidden md:block" : "hidden lg:block";

  const baseRowClassName = cn(
    "block border-b border-rule py-5 text-ink",
    desktopGridClassName,
    gridClassName,
    rowClassName,
  );

  return (
    <div className={cn("border-t-2 border-ink", wrapperClassName)} data-tooltip-boundary>
      <div
        className={cn(
          "hidden items-center border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted",
          headerGridClassName,
          desktopGridClassName,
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
            <div className={mobileContentClassName}>{row.mobile}</div>
            {columns.map((column, index) => (
              <div key={column.id} className={cn(desktopCellClassName, column.cellClassName)}>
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