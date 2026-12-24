/** @type {import('tailwindcss').Config} */
// Homigo palette. Change a colour here and the whole app follows.
//   brand  = berry (buttons, links)      accent = golden (one highlight per screen, always with dark text)
//   slate  = warm neutrals: 50 is the cream page, 900/950 is the plum used for headings and dark sections
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#fbf1f5", 100: "#f5dee8", 200: "#e9bbcf", 300: "#d98faf", 400: "#c5648e", 500: "#b34a79", 600: "#9a3260", 700: "#7e274e", 800: "#5c1f45", 900: "#2a2348" },
        accent: { 500: "#f5b423", 600: "#e3a011" },
        peach: "#ffc48a",
        slate: { 50: "#f6f2ec", 100: "#eee8e0", 200: "#e6ded3", 300: "#d3c9bd", 400: "#746f88", 500: "#625d75", 600: "#504a66", 700: "#3d3757", 800: "#332c50", 900: "#2a2348", 950: "#1e1936" },
      },
      fontFamily: {
        sans: ["Inter", "Noto Sans Devanagari", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "Noto Sans Devanagari", "system-ui", "sans-serif"],
      },
      // One easing for the whole app: quick start, soft landing.
      transitionTimingFunction: { DEFAULT: "cubic-bezier(.2,.7,.2,1)" },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: { rise: "rise .32s cubic-bezier(.2,.7,.2,1) backwards", fade: "fade .18s ease-out backwards" },
    },
  },
  plugins: [],
};
