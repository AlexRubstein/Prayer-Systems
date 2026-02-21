import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-geist-mono)", "Georgia", "serif"],
      },
      colors: {
        urgency: {
          low: "oklch(0.75 0.15 145)",
          normal: "oklch(0.7 0.18 250)",
          high: "oklch(0.65 0.22 35)",
          critical: "oklch(0.55 0.25 25)",
        },
      },
    },
  },
  plugins: [],
};
export default config;
