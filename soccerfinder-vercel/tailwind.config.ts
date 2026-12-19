import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#16A34A",
          dark: "#15803D",
          light: "#DCFCE7",
          glow: "#34D399",
        },
        charcoal: "#0F172A",
      },
      fontFamily: {
        sans: [
          "Plus Jakarta Sans",
          "SF Pro Display",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        glass:
          "0 8px 32px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(255, 255, 255, 0.25)",
        "glass-hover":
          "0 18px 44px rgba(16, 185, 129, 0.14), 0 4px 16px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
        "glass-btn":
          "0 10px 26px rgba(22, 163, 74, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.45)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "50%": { transform: "translate(18px, -20px) scale(1.06)" },
        },
        floatReverse: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "50%": { transform: "translate(-20px, 16px) scale(1.04)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 14s ease-in-out infinite",
        "float-reverse": "floatReverse 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
