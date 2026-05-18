import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-5 py-10 md:px-8 xl:px-16 md:py-12 lg:py-16 xl:py-24">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-cobalt md:text-xs">
        404
      </p>
      <h1 className="mt-3 font-display text-5xl font-bold tracking-tighter md:mt-4 md:text-6xl">
        Not found.
      </h1>
      <p className="mt-4 max-w-md text-[15px] text-muted md:text-base">
        That match or city isn’t on the schedule. Try the{" "}
        <Link href="/" className="text-cobalt underline">
          full schedule
        </Link>
        .
      </p>
    </main>
  );
}
