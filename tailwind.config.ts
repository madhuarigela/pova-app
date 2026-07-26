import type { Config } from "tailwindcss";

// POVA design system — "Bloom" direction.
// Signature idea: the app's accent shifts across 4 cycle-phase hues
// (menstrual / follicular / ovulation / luteal). Neutrals stay warm-cool
// porcelain rather than the generic cream/terracotta AI-default.
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "hsl(var(--base))",
          fg: "hsl(var(--base-fg))",
        },
        surface: {
          DEFAULT: "hsl(var(--surface))",
          raised: "hsl(var(--surface-raised))",
        },
        ink: {
          DEFAULT: "hsl(var(--ink))",
          muted: "hsl(var(--ink-muted))",
          faint: "hsl(var(--ink-faint))",
        },
        plum: {
          50: "#F6EEF4",
          100: "#EAD9E4",
          300: "#B87EA5",
          500: "#8A5079",
          700: "#6B3F5E",
          900: "#3E2438",
        },
        phase: {
          menstrual: "hsl(var(--phase-menstrual))",
          follicular: "hsl(var(--phase-follicular))",
          ovulation: "hsl(var(--phase-ovulation))",
          luteal: "hsl(var(--phase-luteal))",
        },
        border: "hsl(var(--border))",
        ring: "hsl(var(--ring))",
        danger: "hsl(var(--danger))",
        success: "hsl(var(--success))",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.25rem",
      },
      boxShadow: {
        soft: "0 8px 30px -8px hsl(var(--ink) / 0.12)",
        glass: "0 4px 24px -4px hsl(var(--ink) / 0.10), inset 0 1px 0 0 hsl(0 0% 100% / 0.4)",
      },
      backdropBlur: { xs: "2px" },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "ring-draw": { from: { strokeDashoffset: "var(--ring-circumference)" }, to: { strokeDashoffset: "var(--ring-offset)" } },
      },
      animation: {
        "fade-up": "fade-up .5s cubic-bezier(.16,1,.3,1) both",
        "ring-draw": "ring-draw 1.1s cubic-bezier(.16,1,.3,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
