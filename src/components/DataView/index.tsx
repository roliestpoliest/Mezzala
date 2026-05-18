"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { CalendarDays, List, MapPin, type LucideIcon } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

type DataViewContextValue = {
  view: string;
  setView: (key: string) => void;
  registerTab: (key: string) => void;
  tabIndex: (key: string) => number;
  orderedKeys: () => string[];
};

const DataViewContext = createContext<DataViewContextValue | null>(null);

function useDataView() {
  const ctx = useContext(DataViewContext);
  if (!ctx) throw new Error("DataView subcomponents must be used inside <DataView>");
  return ctx;
}

export const tabId = (key: string) => `data-view-tab-${key}`;
export const panelId = (key: string) => `data-view-panel-${key}`;

export type TabItem<K extends string = string> = {
  key: K;
  label: string;
  icon: LucideIcon;
};

export const VIEW_TABS: TabItem<"list" | "calendar" | "map">[] = [
  { key: "list", label: "List", icon: List },
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "map", label: "Map", icon: MapPin },
];

type DataViewProps<K extends string> = {
  view: K;
  onViewChange: (k: K) => void;
  children: ReactNode;
};

export function DataView<K extends string>({ view, onViewChange, children }: DataViewProps<K>) {
  const orderRef = useRef<string[]>([]);

  const value = useMemo<DataViewContextValue>(
    () => ({
      view,
      setView: (k) => onViewChange(k as K),
      registerTab: (k) => {
        if (!orderRef.current.includes(k)) orderRef.current.push(k);
      },
      tabIndex: (k) => orderRef.current.indexOf(k),
      orderedKeys: () => orderRef.current.slice(),
    }),
    [view, onViewChange],
  );

  return (
    <DataViewContext.Provider value={value}>
      <div className="w-full overflow-x-clip">{children}</div>
    </DataViewContext.Provider>
  );
}

type HeaderProps = { align?: "between" | "end"; children: ReactNode };

function Header({ align = "between", children }: HeaderProps) {
  return (
    <div
      data-align={align}
      className="flex flex-col gap-3 border-y border-rule px-5 py-5 sm:gap-4 md:flex-row md:items-center md:gap-4 md:px-8 md:py-6 xl:px-16"
    >
      {children}
    </div>
  );
}

type FilterProps = { label?: string; children: ReactNode };

function Filter({ label, children }: FilterProps) {
  return (
    <div className="flex flex-row items-center gap-2 sm:gap-3 md:gap-4">
      {label ? (
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted md:text-xs">
          {label}
        </span>
      ) : null}
      {children}
    </div>
  );
}

type TabsProps<K extends string> = { items: TabItem<K>[] };

function Tabs<K extends string>({ items }: TabsProps<K>) {
  const ctx = useDataView();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    items.forEach((item) => ctx.registerTab(item.key));
  }, [ctx, items]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, key: K) => {
    const idx = items.findIndex((i) => i.key === key);
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % items.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    const nextKey = items[nextIdx].key;
    ctx.setView(nextKey);
    refs.current[nextKey]?.focus();
  };

  return (
    <div
      role="tablist"
      className="flex w-full items-stretch border border-rule md:ml-auto md:w-auto md:inline-flex"
      data-data-view-tabs
    >
      {items.map((item, i) => {
        const active = ctx.view === item.key;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            ref={(el) => {
              refs.current[item.key] = el;
            }}
            id={tabId(item.key)}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={panelId(item.key)}
            tabIndex={active ? 0 : -1}
            data-testid="data-view-tab"
            onClick={() => ctx.setView(item.key)}
            onKeyDown={(e) => onKeyDown(e, item.key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1 px-2 py-2 text-xs font-medium sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm md:flex-none md:px-5 md:py-3",
              i > 0 && "border-l border-rule",
              active ? "bg-ink font-semibold text-white" : "bg-white text-ink",
            )}
          >
            <Icon size={16} strokeWidth={1.5} className="size-4" />
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

type CountProps = { children: ReactNode };

function Count({ children }: CountProps) {
  return <span className="self-end text-xs text-muted md:self-auto md:text-sm">{children}</span>;
}

type PanelProps = { value: string; children: ReactNode };

function Panel({ value, children }: PanelProps) {
  const ctx = useDataView();
  if (ctx.view !== value) return null;
  return (
    <section
      role="tabpanel"
      id={panelId(value)}
      aria-labelledby={tabId(value)}
      className="w-full overflow-x-clip px-5 py-8 md:px-8 md:py-12 xl:px-16"
    >
      {children}
    </section>
  );
}

function Bar({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse bg-rule", className)} />;
}

type SkeletonProps = {
  columns: ColumnDef<unknown>[];
  rows?: number;
};

function Skeleton({ columns, rows = 8 }: SkeletonProps) {
  const visibleCols = columns;
  const gtcMd = buildSkeletonGtc(columns, "md");
  const gtcLg = buildSkeletonGtc(columns, "lg");
  const gtcXl = buildSkeletonGtc(columns, "xl");

  return (
    <div aria-hidden="true" className="w-full">
      <div className="flex flex-col gap-3 border-y border-rule px-5 py-5 sm:gap-4 md:flex-row md:items-center md:gap-5 md:px-8 md:py-6 xl:px-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 md:gap-4">
          <Bar className="h-3 w-16" />
          <Bar className="h-12 w-full md:w-[280px]" />
        </div>
        <div className="flex flex-col gap-3 md:ml-auto md:flex-row md:items-center md:gap-4">
          <Bar className="h-11 w-full md:w-[280px]" />
          <Bar className="h-3 w-28" />
        </div>
      </div>

      <div
        data-data-table
        className="border-t-2 border-ink px-5 md:px-8 xl:px-16"
        style={
          {
            "--gtc-md": gtcMd,
            "--gtc-lg": gtcLg,
            "--gtc-xl": gtcXl,
          } as React.CSSProperties
        }
      >
        <div className="hidden h-10 border-b border-rule md:block" />
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="block border-b border-rule py-5 md:grid md:items-center md:[grid-template-columns:var(--gtc-md)] lg:[grid-template-columns:var(--gtc-lg)] xl:[grid-template-columns:var(--gtc-xl)]"
          >
            <div className="md:hidden">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Bar className="h-7 w-20" />
                  <Bar className="mt-2 h-3 w-12" />
                </div>
                <Bar className="h-6 w-16 shrink-0" />
              </div>
              <div className="mt-3 space-y-2">
                <Bar className="h-4 w-3/4" />
                <Bar className="h-3 w-1/2" />
                <div className="border-t border-dashed border-rule pt-3 space-y-2">
                  <Bar className="h-3 w-2/3" />
                  <Bar className="h-3 w-1/3" />
                </div>
              </div>
            </div>
            {visibleCols.map((c, i) => (
              <div
                key={(c.id as string) ?? i}
                className={cn(
                  "hidden md:block min-w-0",
                  skeletonShowFromClass(c.meta?.showFrom),
                )}
              >
                <Bar className={cn("h-4", i === 0 ? "w-12" : "w-3/4")} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function skeletonShowFromClass(showFrom?: "md" | "lg" | "xl") {
  if (showFrom === "lg") return "hidden lg:block";
  if (showFrom === "xl") return "hidden xl:block";
  return "";
}

function buildSkeletonGtc(columns: ColumnDef<unknown>[], tier: "md" | "lg" | "xl") {
  const tierOrder: Record<"md" | "lg" | "xl", number> = { md: 0, lg: 1, xl: 2 };
  return columns
    .filter((c) => tierOrder[c.meta?.showFrom ?? "md"] <= tierOrder[tier])
    .map((c) => trackForTier(c.meta?.gridWidth, tier))
    .join(" ");
}

function trackForTier(
  width: { md: string; lg?: string; xl?: string } | undefined,
  tier: "md" | "lg" | "xl",
): string {
  if (!width) return "minmax(0, 1fr)";
  if (tier === "xl") return width.xl ?? width.lg ?? width.md;
  if (tier === "lg") return width.lg ?? width.md;
  return width.md;
}

DataView.Header = Header;
DataView.Filter = Filter;
DataView.Tabs = Tabs;
DataView.Count = Count;
DataView.Panel = Panel;
DataView.Skeleton = Skeleton;

export { trackForTier, skeletonShowFromClass, Skeleton as DataViewSkeleton };
