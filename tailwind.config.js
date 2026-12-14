/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        mondayPulse: {
          "0%": { opacity: "0.75", transform: "scale(1)" },
          "30%": { opacity: "1", transform: "scale(1.06)" },
          "100%": { opacity: "0.75", transform: "scale(1)" },
        },
      },
      animation: {
        mondayPulse: "mondayPulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite",
      },
    },
  },
  plugins: [],
};
