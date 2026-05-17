import type { Config } from "tailwindcss";

// Theme derived from stacks-brand-tokens.js (official Stacks brand)
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stacks: {
          purple: "#765BFF",
          midPurple: "#9985FF",
          lightPurple: "#BBADFF",
          orange: "#FC6432",
          btcOrange: "#FD9D41",
          black: "#141414",
          sand: {
            100: "#F3F2F0",
            200: "#E6E4E2",
            300: "#D8D6D3",
            400: "#B7B4B0",
            500: "#95918C",
            600: "#7B7775",
            700: "#605D5D",
            800: "#484747",
            900: "#303030",
          },
        },
      },
      fontFamily: {
        display: ["var(--font-dm-sans)", "sans-serif"],
        mono: ["var(--font-dm-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
