import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#05060A",
        "deep-space": "#0B0F1A",
        midnight: "#111A2E",
        charcoal: "#1A2233",
        "srustiq-violet": "#8B7CFF",
        "aurora-blue": "#5AC8FA",
        "human-gold": "#F5C86B",
        primary: "#F4F6FB",
        secondary: "#A8B1C7",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-space-grotesk)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;