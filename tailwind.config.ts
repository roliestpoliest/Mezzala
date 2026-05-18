import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}", "./src/features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      maxWidth: {
        cap: "1440px",
      },
      colors: {
        ink: "#0A0A0A",
        muted: "#5C5C5C",
        rule: "#E5E5E5",
        cobalt: "#1B3FCC",
        impact: {
          low: "#2F7D3A",
          med: "#C77D11",
          high: "#B71C1C",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
