import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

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
  title: "Mezzala — World Cup 2026 traffic planner",
  description: "Plan around the 104 World Cup 2026 matches that will impact traffic in your city.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} overflow-x-clip`}>
      <body className="overflow-x-clip font-sans">
        <Providers>
          <Header />
          <div className="mx-auto w-full max-w-cap">
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
