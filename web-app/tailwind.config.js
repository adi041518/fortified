/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: 'rgba(255,255,255,0.04)',
          hover: 'rgba(255,255,255,0.07)',
          border: 'rgba(255,255,255,0.08)',
        },
        accent: {
          DEFAULT: '#f59e0b',
          light: '#fbbf24',
          dark: '#d97706',
          glow: 'rgba(245,158,11,0.25)',
        },
        brand: {
          bg: '#080c14',
          card: '#0f1629',
          elevated: '#151d32',
        },
      },
      backgroundImage: {
        'mesh': 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(245,158,11,0.15), transparent), radial-gradient(ellipse 60% 50% at 100% 50%, rgba(45,212,191,0.08), transparent), radial-gradient(ellipse 50% 40% at 0% 80%, rgba(99,102,241,0.1), transparent)',
        'grid-pattern': 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '64px 64px',
      },
      boxShadow: {
        'glow': '0 0 40px rgba(245,158,11,0.15)',
        'glow-sm': '0 0 20px rgba(245,158,11,0.1)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'elevated': '0 8px 32px rgba(0,0,0,0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
}
