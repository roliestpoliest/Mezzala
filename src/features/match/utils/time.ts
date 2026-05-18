const TZ_LABELS: Record<string, string> = {
  "America/Los_Angeles": "PT",
  "America/Denver": "MT",
  "America/Chicago": "CT",
  "America/Mexico_City": "CT",
  "America/New_York": "ET",
  "America/Halifax": "AT",
};

export function tzLabel(tz: string): string {
  return TZ_LABELS[tz] ?? tz;
}

export function parseDateParts(iso: string): { month: string; day: string; weekday: string } {
  const d = new Date(iso + "T12:00:00Z");
  return {
    month: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
    day: d.toLocaleDateString("en-US", { day: "2-digit", timeZone: "UTC" }),
    weekday: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
  };
}

export function formatShortDate(iso: string): string {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatLongDate(iso: string): string {
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}


export function isWeekend(iso: string): boolean {
  const day = new Date(iso + "T12:00:00Z").getUTCDay();
  return day === 0 || day === 6;
}
