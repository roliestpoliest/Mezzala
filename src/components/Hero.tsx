export function Hero({ matchCount,  cityCount }: { matchCount: number; cityCount: number }) {
  return (
    <div className="w-full overflow-x-clip">
      <section className="flex flex-col gap-6 border-b border-rule px-5 py-10 md:flex-row md:flex-wrap md:items-start md:justify-between md:gap-16 md:px-8 xl:px-16 md:py-12 lg:py-16 xl:py-24">
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-cobalt md:text-xs">
          Jun 11 – Jul 19, 2026 · {cityCount} cities
        </p>
        <h1 className="mt-5 font-display text-[44px] font-bold leading-[1.04] tracking-tighter text-ink md:mt-6 md:text-7xl md:leading-[0.95]">
          Plan around {matchCount} World Cup matches that will own the streets.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-[1.5] text-muted md:mt-8 md:text-lg md:leading-7">
          Pick your city. See exactly when traffic will spike around the stadium, when egress
          clears, and which days are worth working from home.
        </p>
      </div>

    </section>
    </div>
  );
}
