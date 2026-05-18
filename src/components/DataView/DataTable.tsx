"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import { cn } from "@/lib/utils";

export type ColumnAlign = "left" | "right" | "center";

export type DataTableColumnMeta<Row = unknown> = {
  gridWidth: { md: string; lg?: string; xl?: string };
  align?: ColumnAlign;
  showFrom?: "md" | "lg" | "xl";
  mobileCell?: (row: Row) => ReactNode;
  cellClassName?: string;
  headerClassName?: string;
};

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    gridWidth?: { md: string; lg?: string; xl?: string };
    align?: ColumnAlign;
    showFrom?: "md" | "lg" | "xl";
    mobileCell?: (row: TData) => ReactNode;
    cellClassName?: string;
    headerClassName?: string;
  }
}

type DataTableProps<Row> = {
  data: Row[];
  columns: ColumnDef<Row>[];
  getRowId?: (row: Row) => string;
  rowHref?: (row: Row) => string | undefined;
  collapsible?: { initial: number };
  onExpandedChange?: (expanded: boolean) => void;
  empty?: ReactNode;
};

const TIER_ORDER: Record<"md" | "lg" | "xl", number> = { md: 0, lg: 1, xl: 2 };

function trackForTier(
  width: DataTableColumnMeta["gridWidth"] | undefined,
  tier: "md" | "lg" | "xl",
): string {
  if (!width) return "minmax(0, 1fr)";
  if (tier === "xl") return width.xl ?? width.lg ?? width.md;
  if (tier === "lg") return width.lg ?? width.md;
  return width.md;
}

function buildGtc<Row>(columns: ColumnDef<Row>[], tier: "md" | "lg" | "xl") {
  return columns
    .filter((c) => TIER_ORDER[c.meta?.showFrom ?? "md"] <= TIER_ORDER[tier])
    .map((c) => trackForTier(c.meta?.gridWidth, tier))
    .join(" ");
}

function showFromClass(showFrom?: "md" | "lg" | "xl") {
  if (showFrom === "lg") return "hidden lg:block";
  if (showFrom === "xl") return "hidden xl:block";
  return "";
}

function alignClass(align?: ColumnAlign, isCell = true) {
  if (align === "right") return isCell ? "flex justify-end" : "text-right";
  if (align === "center") return isCell ? "flex justify-center" : "text-center";
  return "";
}

export function DataTable<Row>({
  data,
  columns,
  getRowId,
  rowHref,
  collapsible,
  onExpandedChange,
  empty,
}: DataTableProps<Row>) {
  const [expanded, setExpanded] = useState(false);
  const isCollapsible = !!collapsible;
  useEffect(() => {
    setExpanded(false);
    onExpandedChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCollapsible]);
  const showToggle = !!collapsible && data.length > collapsible.initial;
  const initial = collapsible?.initial;
  const visible = useMemo(
    () => (!showToggle || expanded ? data : data.slice(0, initial!)),
    [data, showToggle, expanded, initial],
  );
  const coreRowModel = useMemo(() => getCoreRowModel<Row>(), []);
  const getRowIdFn = useMemo(
    () => (getRowId ? (r: Row) => getRowId(r) : undefined),
    [getRowId],
  );

  const table = useReactTable<Row>({
    data: visible,
    columns,
    getCoreRowModel: coreRowModel,
    getRowId: getRowIdFn,
  });

  if (data.length === 0 && empty) {
    return <>{empty}</>;
  }

  const gtcMd = buildGtc(columns, "md");
  const gtcLg = buildGtc(columns, "lg");
  const gtcXl = buildGtc(columns, "xl");

  const headerCells = table.getHeaderGroups()[0]?.headers ?? [];

  return (
    <div
      data-data-table
      data-tooltip-boundary
      className="border-t-2 border-ink"
      style={
        {
          "--gtc-md": gtcMd,
          "--gtc-lg": gtcLg,
          "--gtc-xl": gtcXl,
        } as React.CSSProperties
      }
    >
      <div
        role="row"
        className="hidden md:grid md:items-stretch border-b border-rule py-4 text-[11px] font-semibold uppercase tracking-widest text-muted md:[grid-template-columns:var(--gtc-md)] lg:[grid-template-columns:var(--gtc-lg)] xl:[grid-template-columns:var(--gtc-xl)]"
      >
        {headerCells.map((h) => {
          const meta = h.column.columnDef.meta;
          const align = meta?.align;
          return (
            <div
              key={h.id}
              role="columnheader"
              className={cn(
                "flex min-w-0 items-center",
                align === "right" && "justify-end",
                align === "center" && "justify-center",
                showFromClass(meta?.showFrom),
                meta?.headerClassName,
              )}
            >
              {flexRender(h.column.columnDef.header, h.getContext())}
            </div>
          );
        })}
      </div>

      {table.getRowModel().rows.map((row) => {
        const href = rowHref?.(row.original);
        const cells = row.getVisibleCells();
        const mobileCols = row
          .getAllCells()
          .map((c) => ({
            cell: c,
            node: c.column.columnDef.meta?.mobileCell?.(row.original),
            align: c.column.columnDef.meta?.align,
          }))
          .filter((c) => c.node != null);

        const trailingIndex = mobileCols.findIndex((c) => c.align === "right");
        const trailing = trailingIndex >= 0 ? mobileCols[trailingIndex] : undefined;
        const stacked = mobileCols.filter((_, i) => i !== trailingIndex);
        const primary = stacked[0];
        const secondaries = stacked.slice(1);

        const inner = (
          <div className="block">
            <div className="md:hidden">
              <div className="flex items-start justify-between gap-3">
                {primary ? (
                  <div className="min-w-0 flex-1">{primary.node}</div>
                ) : (
                  <div className="min-w-0 flex-1" />
                )}
                {trailing ? <div className="shrink-0">{trailing.node}</div> : null}
              </div>
              {secondaries.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {secondaries.map((s, i) => (
                    <div key={i}>{s.node}</div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="hidden md:grid md:items-stretch md:[grid-template-columns:var(--gtc-md)] lg:[grid-template-columns:var(--gtc-lg)] xl:[grid-template-columns:var(--gtc-xl)]">
              {cells.map((c) => {
                const meta = c.column.columnDef.meta;
                const align = meta?.align;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      "flex min-w-0 items-center",
                      align === "right" && "justify-end",
                      align === "center" && "justify-center",
                      showFromClass(meta?.showFrom),
                      meta?.cellClassName,
                    )}
                  >
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </div>
                );
              })}
            </div>
          </div>
        );

        const rowClass =
          "block border-b border-rule py-5 text-ink" + (href ? " hover:bg-rule/40" : "");

        return href ? (
          <Link
            key={row.id}
            href={href}
            role="row"
            data-testid="data-table-row"
            className={rowClass}
          >
            {inner}
          </Link>
        ) : (
          <div
            key={row.id}
            role="row"
            data-testid="data-table-row"
            className={rowClass}
          >
            {inner}
          </div>
        );
      })}

      {showToggle ? (
        <div className="relative z-50 flex items-center justify-between gap-4 py-5">
          <span className="text-xs text-muted md:text-sm">
            {expanded ? (
              <>Showing <strong className="font-semibold text-ink">{data.length}</strong> {data.length === 1 ? "match" : "matches"}</>
            ) : (
              <>Showing <strong className="font-semibold text-ink">{visible.length} of {data.length}</strong></>
            )}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget
                .closest("[data-data-table]")
                ?.dispatchEvent(
                  new CustomEvent("data-table:dismiss-tooltips", { bubbles: false }),
                );
              const next = !expanded;
              setExpanded(next);
              onExpandedChange?.(next);
            }}
            className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white"
          >
            {expanded ? (
              <>
                Show less
                <ChevronUp size={16} strokeWidth={1.5} className="size-4" />
              </>
            ) : (
              <>
                Show all {data.length}
                <ChevronDown size={16} strokeWidth={1.5} className="size-4" />
              </>
            )}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export { trackForTier, buildGtc, showFromClass, alignClass };
