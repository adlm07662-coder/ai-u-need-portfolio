/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050912",            // matte navy-black
        navy: { 950: "#0a1220", 900: "#0d1b30", 800: "#12284a", 700: "#1a3869" },
        charcoal: { 900: "#14171d", 800: "#1b1f27", 700: "#262b35" },
        steel: { 300: "#c3cddc", 400: "#8f9cb1", 500: "#66748b" }, // metallic text tones
        volt: { 300: "#7fb0ff", 400: "#4d8fff", 500: "#2f7bff", 600: "#1f62db" }, // electric blue
        cyan: { 300: "#8be8f8", 400: "#62d8f6", 500: "#28b9df" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
        sans: ['"Instrument Sans Variable"', '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
      },
      letterSpacing: { tightish: "-0.015em" },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(20px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { rise: "rise 800ms cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [],
};
