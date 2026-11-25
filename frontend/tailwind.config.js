/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agent: {
          bg: "#0B0F19",
          card: "#131C2E",
          cardHover: "#1B273E",
          border: "#23334F",
          accent: "#3B82F6",
          purple: "#8B5CF6",
          emerald: "#10B981",
          amber: "#F59E0B",
          rose: "#F43F5E"
        }
      }
    },
  },
  plugins: [],
}
