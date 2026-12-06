const colors = require("tailwindcss/colors");

module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      black: colors.black,
      white: colors.white,
      gray: colors.gray,

      // revamp palette — pulled from the ref board
      paper: "#F3ECDD", // parchment / Dior ad
      "paper-deep": "#E7DCC4",
      ink: "#1B1714", // ink line drawings
      "ink-soft": "#4A423B",
      lacquer: "#9C1C1C", // the red embossed horse card / jazz painting
      rose: "#E9C6C3", // "idgaf" + museum quote pink
      navy: "#1E2840", // the CD
      hilma: "#7E9DD8", // blue on Hilma's swan
      gold: "#D8A93C", // gold horse / sparks
    },
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        condensed: ["var(--font-condensed)", "Impact", "sans-serif"],
        type: ["var(--font-type)", "Courier New", "monospace"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
