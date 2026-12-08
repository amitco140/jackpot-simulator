/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
        surface: 'rgba(30, 41, 59, 0.7)',
        primary: '#10b981',
        'primary-hover': '#059669',
        secondary: '#6366f1',
        accent: '#f43f5e',
        text: '#f8fafc',
        'text-muted': '#94a3b8',
      },
      gridTemplateColumns: {
        'roulette-table': 'repeat(14, 75px)',
      },
      gridTemplateRows: {
        'roulette-table': 'repeat(5, 75px)',
      },
      fontFamily: {
        space: ['Space Grotesk', 'sans-serif'],
      },
      animation: {
        'card-spin': 'card-spin 0.5s forwards',
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'deal-card': 'deal-card 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      },
      keyframes: {
        'card-spin': {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 15px rgba(16, 185, 129, 0.5)' },
          '50%': { opacity: '0.8', boxShadow: '0 0 25px rgba(16, 185, 129, 0.8)' },
        },
        'deal-card': {
          '0%': { transform: 'translateY(-100px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
