const FACTORS = [
  {
    weight: "×",
    weightLabel: "times",
    label: "Capacity × load factor",
    note: "expected attendees",
  },
  { weight: "×", weightLabel: "times", label: "Car mode share", note: "rail proximity adjusts" },
  {
    weight: "÷",
    weightLabel: "divided by",
    label: "Dispersal factor",
    note: "highways + corridors",
  },
  { weight: "×", weightLabel: "times", label: "Rush, day, stage", note: "Friday PM is worst" },
];

export function MethodStrip() {
  return (
    <section
      id="method"
      className="ml-[calc(50%-50vw)] w-screen bg-ink py-10 text-white md:py-12 xl:py-16"
    >
      <div className="mx-auto flex w-full max-w-cap flex-col gap-8 px-5 md:flex-row md:flex-wrap md:items-start md:gap-24 md:px-8 xl:px-16">
        <div className="max-w-sm">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/50 md:text-xs">
            How impact is scored
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
            Estimated peak vehicles per hour. Bucketed by tournament quantile.
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:flex md:flex-wrap md:gap-16">
          {FACTORS.map((f) => (
            <div key={f.label} className="flex flex-col gap-1">
              <span
                aria-label={f.weightLabel}
                className="font-display text-2xl font-bold tracking-tight md:text-3xl"
              >
                <span aria-hidden="true">{f.weight}</span>
              </span>
              <span className="text-xs font-semibold md:text-sm">{f.label}</span>
              <span className="text-[11px] text-white/60 md:text-xs">{f.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
