import type { Config } from "tailwindcss";

/**
 * Calm, trustworthy SaaS palette:
 * - navy:   deep brand background / headings
 * - slate:  neutral text + surfaces (via Tailwind's built-in slate)
 * - accent: muted blue/green for CTAs and highlights
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f4f9",
          100: "#dae3f0",
          200: "#b6c7e0",
          300: "#8aa4cc",
          400: "#5f7fb4",
          500: "#42619a",
          600: "#344e7e",
          700: "#2b3f66",
          800: "#1f2e4d",
          900: "#16223a",
          950: "#0d1626",
        },
        accent: {
          50: "#eefbf6",
          100: "#d6f5e8",
          200: "#b0ebd4",
          300: "#7adabb",
          400: "#42c19c",
          500: "#1fa583",
          600: "#13856b",
          700: "#126a57",
          800: "#135447",
          900: "#12463c",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
