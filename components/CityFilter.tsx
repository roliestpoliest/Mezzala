"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { MetroSummary } from "@/lib/metros";

type CityFilterProps = {
  cities: MetroSummary[];
  value: string | null;
  onChange: (slug: string | null) => void;
};

export function CityFilter({ cities, value, onChange }: CityFilterProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const selected = cities.find((c) => c.slug === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((c) => c.name.toLowerCase().includes(q));
  }, [cities, query]);

  // Close on click outside the container
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const toggle = () => {
    if (open) {
      setOpen(false);
      setQuery("");
    } else {
      setOpen(true);
    }
  };

  // onChange called synchronously — no setTimeout, no deferred state
  const pick = (slug: string | null) => {
    onChange(slug);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full md:w-[280px]">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        className="inline-flex w-full items-center justify-between gap-2 border border-ink bg-white px-4 py-3 text-left text-sm font-medium text-ink"
      >
        <span className="truncate">{selected ? selected.name : "All cities"}</span>
        <ChevronDown size={16} strokeWidth={1.5} className="size-4 shrink-0" />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 top-full z-50 w-full border border-ink bg-white shadow-xl"
        >
          <div className="border-b border-rule px-4 py-3">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cities…"
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            />
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            <button
              type="button"
              role="option"
              aria-selected={value === null}
              onClick={() => pick(null)}
              data-active={value === null}
              className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm text-ink outline-none hover:bg-ink hover:text-white data-[active=true]:bg-ink data-[active=true]:text-white"
            >
              All cities
            </button>
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted">No cities found.</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  role="option"
                  aria-selected={value === c.slug}
                  onClick={() => pick(c.slug)}
                  data-active={value === c.slug}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm text-ink outline-none hover:bg-ink hover:text-white data-[active=true]:bg-ink data-[active=true]:text-white"
                >
                  {c.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
