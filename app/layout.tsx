import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Midfielders — World Cup 2026 traffic planner",
  description: "Plan around the 104 World Cup 2026 matches that will impact traffic in your city.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans">
        <Providers>
          <header className="flex items-center justify-between border-b border-rule px-5 py-4 md:px-16 md:py-6">
            <Link href="/" className="flex flex-col items-baseline gap-0.5 md:flex-row md:gap-3">
              <span className="font-display text-xl font-bold tracking-tight md:text-2xl">
                Midfielders
              </span>
              <span className="text-[11px] text-muted md:text-sm">
                <span className="md:hidden">WC 2026 traffic planner</span>
                <span className="hidden md:inline">World Cup 2026 traffic planner</span>
              </span>
            </Link>
            <nav className="hidden gap-8 text-sm font-medium md:flex">
              <Link href="/">Schedule</Link>
              <Link href="/?view=map">Cities</Link>
              <Link href="/#method">Method</Link>
            </nav>
            <button
              type="button"
              aria-label="Open menu"
              className="flex size-10 items-center justify-center border border-ink md:hidden"
            >
              <span className="flex flex-col gap-1">
                <span className="block h-px w-4 bg-ink" />
                <span className="block h-px w-4 bg-ink" />
                <span className="block h-px w-4 bg-ink" />
              </span>
            </button>
          </header>
          {children}
        </Providers>
      </body>
    </html>
  );
}
