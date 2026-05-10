const FACTORS = [
  { weight: "+3", label: "70k+ stadium", note: "SoFi, MetLife, AT&T" },
  { weight: "+3", label: "Final or knockout", note: "SF, QF, R16" },
  { weight: "+1", label: "Weekday", note: "Mon – Fri" },
  { weight: "+1", label: "Rush-hour overlap", note: "7–9, 16–19 local" },
];

export function MethodStrip() {
  return (
    <section
      id="method"
      className="flex flex-col gap-8 bg-ink px-5 py-10 text-white md:flex-row md:flex-wrap md:items-start md:gap-24 md:px-16 md:py-16"
    >
      <div className="max-w-sm">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/50 md:text-xs">
          How impact is scored
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
          Capacity, stage, weekday, kickoff hour. No magic.
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:flex md:flex-wrap md:gap-16">
        {FACTORS.map((f) => (
          <div key={f.label} className="flex flex-col gap-1">
            <span className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              {f.weight}
            </span>
            <span className="text-xs font-semibold md:text-sm">{f.label}</span>
            <span className="text-[11px] text-white/60 md:text-xs">{f.note}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
