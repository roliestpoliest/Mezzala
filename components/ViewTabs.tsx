"use client";

import { List, CalendarDays, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewKey = "list" | "calendar" | "map";

const TABS: { key: ViewKey; label: string; Icon: typeof List }[] = [
  { key: "list", label: "List", Icon: List },
  { key: "calendar", label: "Calendar", Icon: CalendarDays },
  { key: "map", label: "Map", Icon: MapPin },
];

export function ViewTabs({ value, onChange }: { value: ViewKey; onChange: (v: ViewKey) => void }) {
  return (
    <div
      role="tablist"
      className="flex w-full items-stretch border border-rule sm:w-auto md:inline-flex"
    >
      {TABS.map(({ key, label, Icon }, i) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1 px-2 py-2 text-xs font-medium sm:flex-none sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm md:px-5 md:py-3",
              i > 0 && "border-l border-rule",
              active ? "bg-ink font-semibold text-white" : "bg-white text-ink",
            )}
          >
            <Icon className="size-4" strokeWidth={1.5} />
            <span className="sm:inline hidden">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
