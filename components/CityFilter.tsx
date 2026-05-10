"use client";

import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { CitySummary } from "@/lib/cities";
import { cityLabel } from "@/lib/city-abbreviations";

type Props = {
  cities: CitySummary[];
  value: string | null;
  onChange: (city: string | null) => void;
};

export function CityFilter({ cities, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const selectedCity = value ? cities.find((city) => city.name === value) : undefined;
  const label = selectedCity ? cityLabel(selectedCity.name) : "All cities";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex min-w-[280px] items-center gap-3 border border-ink bg-white px-4 py-3 text-left text-base font-semibold text-ink"
        >
          <span className="flex-1">{label}</span>
          <ChevronDown className="size-4 shrink-0" strokeWidth={1.5} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0">
        <Command>
          <CommandInput placeholder="Search city…" />
          <CommandList>
            <CommandEmpty>No matches.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                onSelect={() => {
                  onChange(null);
                  setOpen(false);
                }}
              >
                <span>All cities</span>
                {value === null ? <Check className="size-4" strokeWidth={1.5} /> : null}
              </CommandItem>
              {cities.map((c) => (
                <CommandItem
                  key={c.slug}
                  value={c.name}
                  onSelect={() => {
                    onChange(c.name);
                    setOpen(false);
                  }}
                >
                  <span>
                    {cityLabel(c.name)}
                    <span className="ml-2 text-xs text-muted">{c.matchCount}</span>
                  </span>
                  {value === c.name ? <Check className="size-4" strokeWidth={1.5} /> : null}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
