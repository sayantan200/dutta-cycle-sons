import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "rgb(var(--obsidian) / <alpha-value>)",
        charcoal: "rgb(var(--charcoal) / <alpha-value>)",
        carbon: "rgb(var(--carbon) / <alpha-value>)",
        blaze: "#FF5A1F",
        blazeHover: "#FF7340",
        whatsapp: "#25D366",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
      },
      boxShadow: {
        blaze: "0 18px 50px -20px rgba(255, 90, 31, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
