export function CityViewSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="w-full overflow-x-hidden">
      <div className="animate-pulse" aria-hidden="true">
      <div className="flex flex-col gap-4 border-y border-rule px-5 py-5 md:flex-row md:flex-wrap md:items-center md:gap-6 md:px-8 lg:px-16 md:py-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
          <div className="h-3 w-16 bg-rule" />
          <div className="h-12 w-full bg-rule md:w-[280px]" />
        </div>
        <div className="flex flex-col gap-3 md:ml-auto md:flex-row md:items-center md:gap-6">
          <div className="h-11 w-full bg-rule md:w-[280px]" />
          <div className="h-3 w-28 bg-rule" />
        </div>
      </div>
      <div className="px-5 py-8 md:px-8 lg:px-16 md:py-12">
        <div className="border-t-2 border-ink">
          <div className="hidden h-10 border-b border-rule md:block" />
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="border-b border-rule py-5 md:flex md:items-center">
      <div className="flex items-start justify-between gap-3 md:contents">
        <div className="md:w-[88px] md:shrink-0">
          <div className="h-7 w-20 bg-rule" />
          <div className="mt-2 h-3 w-12 bg-rule" />
        </div>
        <div className="md:hidden">
          <div className="h-6 w-16 bg-rule" />
        </div>
        <div className="hidden h-4 w-24 bg-rule md:block md:w-[120px]" />
        <div className="hidden md:block md:w-[240px]">
          <div className="h-4 w-40 bg-rule" />
          <div className="mt-2 h-3 w-32 bg-rule" />
        </div>
      </div>
      <div className="mt-3 md:mt-0 md:flex-1">
        <div className="h-4 w-48 bg-rule" />
        <div className="mt-2 h-3 w-56 bg-rule" />
      </div>
      <div className="mt-3 border-t border-dashed border-rule pt-3 md:hidden">
        <div className="h-3 w-40 bg-rule" />
        <div className="mt-2 h-3 w-48 bg-rule" />
      </div>
      <div className="hidden h-4 w-20 bg-rule md:block md:w-[140px]" />
      <div className="hidden md:flex md:w-[120px] md:justify-end">
        <div className="h-6 w-20 bg-rule" />
      </div>
    </div>
  );
}
