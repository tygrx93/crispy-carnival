/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // PII type colors
        'pii-person': '#3B82F6',      // blue
        'pii-email': '#10B981',       // green
        'pii-phone': '#8B5CF6',       // purple
        'pii-address': '#F97316',     // orange
        'pii-company': '#EC4899',     // pink
        'pii-date': '#06B6D4',        // cyan
        'pii-financial': '#EAB308',   // yellow
        'pii-account': '#EF4444',     // red
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow': 'flow 1.5s ease-in-out infinite',
      },
      keyframes: {
        flow: {
          '0%, 100%': { opacity: 0.3 },
          '50%': { opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
