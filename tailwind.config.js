/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Premium, calm aesthetic
        'primary': {
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#868e96',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
        },
        'accent': {
          DEFAULT: '#4a6fa5',
          light: '#6b8fc5',
          dark: '#2a4f85',
        },
        'surface': {
          DEFAULT: '#1a1d23',
          light: '#252830',
          lighter: '#2d3139',
        },
        // School colors
        'school': {
          'tcm-classical': '#8B4513',
          'tcm-modern': '#2E8B57',
          'japanese': '#4169E1',
          'five-element': '#9932CC',
          'korean': '#FF6347',
          'auricular': '#FFD700',
        },
        // Confidence visualization
        'confidence': {
          high: '#4ade80',
          medium: '#facc15',
          low: '#f87171',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(74, 111, 165, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(74, 111, 165, 0.8)' },
        },
      },
    },
  },
  plugins: [],
}
