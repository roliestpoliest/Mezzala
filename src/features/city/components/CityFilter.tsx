"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { MetroSummary } from "@/features/city/utils/metros";

type CityFilterProps = {
  cities: MetroSummary[];
  value: string | null;
  onChange: (slug: string | null) => void;
};

export function CityFilter({ cities, value, onChange }: CityFilterProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = cities.find((c) => c.slug === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((c) => c.name.toLowerCase().includes(q));
  }, [cities, query]);

  // Options list: index 0 = "All cities", index 1..N = filtered cities
  // When query is non-empty, highlight first city result; otherwise no highlight
  useEffect(() => {
    setActiveIndex(query.trim() && filtered.length > 0 ? 1 : -1);
  }, [query, open, filtered.length]);

  // Scroll active option into view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>("[data-highlighted=true]");
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, open]);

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

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const total = 1 + filtered.length; // "All cities" + filtered
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % total);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i <= 0 ? total - 1 : i - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (activeIndex === 0) {
          pick(null);
        } else {
          const city = filtered[activeIndex - 1];
          if (city) pick(city.slug);
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, activeIndex, filtered]);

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

  const pick = (slug: string | null) => {
    onChange(slug);
    setOpen(false);
    setQuery("");
  };

  const optionClass = (highlighted: boolean) =>
    [
      "flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm outline-none",
      highlighted ? "bg-ink text-white" : "text-ink hover:bg-ink hover:text-white",
    ].join(" ");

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
          <div ref={listRef} className="max-h-72 overflow-y-auto p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              role="option"
              aria-selected={value === null}
              data-highlighted={activeIndex === 0}
              onClick={() => pick(null)}
              onMouseEnter={() => setActiveIndex(0)}
              className={optionClass(activeIndex === 0)}
            >
              All cities
              {value === null && <Check size={14} strokeWidth={2} className="shrink-0" />}
            </button>
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted">No cities found.</p>
            ) : (
              filtered.map((c, i) => (
                <button
                  key={c.slug}
                  type="button"
                  role="option"
                  aria-selected={value === c.slug}
                  data-highlighted={activeIndex === i + 1}
                  onClick={() => pick(c.slug)}
                  onMouseEnter={() => setActiveIndex(i + 1)}
                  className={optionClass(activeIndex === i + 1)}
                >
                  {c.name}
                  {value === c.slug && <Check size={14} strokeWidth={2} className="shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
