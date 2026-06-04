"use client";

import { useState } from "react";
import Link from "next/link";
import { useTimeFormat } from "@/lib/time-format-context";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { format, toggleFormat } = useTimeFormat();

  return (
    <header className="relative w-full overflow-x-clip border-b border-rule">
      <div className="mx-auto w-full max-w-cap flex items-center justify-between px-5 py-4 md:px-8 xl:px-16 md:py-5 xl:py-6">
      <Link href="/" className="flex flex-col items-baseline gap-0.5 md:flex-row md:gap-3">
        <span className="font-display text-xl font-bold tracking-tight md:text-2xl">
          Mezzala
        </span>
        <span className="text-[11px] text-muted md:text-sm">
          <span className="md:hidden">WC 2026 traffic planner</span>
          <span className="hidden md:inline">World Cup 2026 traffic planner</span>
        </span>
      </Link>
      <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
        <button
          type="button"
          onClick={toggleFormat}
          className="rounded border border-ink px-3 py-1.5 text-xs font-semibold uppercase tracking-widest transition-colors hover:bg-ink hover:text-white"
        >
          {format}
        </button>
        <Link href="/">Schedule</Link>
        <Link href="/city">Cities</Link>
        <Link href="/bracket">Bracket</Link>
      </nav>
      <div className="flex items-center gap-4 md:hidden">
        <button
          type="button"
          onClick={toggleFormat}
          className="rounded border border-ink px-2 py-1 text-xs font-semibold uppercase tracking-widest transition-colors hover:bg-ink hover:text-white"
        >
          {format}
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="flex size-10 items-center justify-center border border-ink"
        >
          <span className="flex flex-col gap-1">
            <span className="block h-px w-4 bg-ink" />
            <span className="block h-px w-4 bg-ink" />
            <span className="block h-px w-4 bg-ink" />
          </span>
        </button>
      </div>
      {menuOpen && (
        <div className="absolute right-0 top-full z-50 w-48 border-b border-r border-rule bg-white md:hidden">
          <nav className="flex flex-col gap-4 px-5 py-4">
            <Link href="/" onClick={() => setMenuOpen(false)} className="text-sm font-medium">
              Schedule
            </Link>
            <Link href="/city" onClick={() => setMenuOpen(false)} className="text-sm font-medium">
              Cities
            </Link>
            <Link href="/bracket" onClick={() => setMenuOpen(false)} className="text-sm font-medium">
              Bracket
            </Link>
          </nav>
        </div>
      )}
      </div>
    </header>
  );
}
