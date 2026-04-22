/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: "#ff4dc4",
          purple: "#a855f7",
          cyan: "#22d3ee",
          lime: "#a3e635",
        },
      },
      boxShadow: {
        neon: "0 0 20px rgba(255, 77, 196, 0.55), 0 0 40px rgba(168, 85, 247, 0.35)",
        cyan: "0 0 20px rgba(34, 211, 238, 0.55)",
      },
      animation: {
        "pulse-slow": "pulse 2.4s ease-in-out infinite",
        "match-pop": "matchPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "swipe-left": "swipeLeft 0.35s ease-out forwards",
        "swipe-right": "swipeRight 0.35s ease-out forwards",
        float: "float 3s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
      keyframes: {
        matchPop: {
          "0%": { transform: "scale(0.4) rotate(-8deg)", opacity: 0 },
          "60%": { transform: "scale(1.1) rotate(3deg)", opacity: 1 },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: 1 },
        },
        swipeLeft: {
          "0%": { transform: "translateX(0) rotate(0)", opacity: 1 },
          "100%": { transform: "translateX(-140%) rotate(-18deg)", opacity: 0 },
        },
        swipeRight: {
          "0%": { transform: "translateX(0) rotate(0)", opacity: 1 },
          "100%": { transform: "translateX(140%) rotate(18deg)", opacity: 0 },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
