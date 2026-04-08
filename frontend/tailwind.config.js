/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        earth: {
          50: '#faf7f2',
          100: '#f2ead8',
          200: '#e4d4b0',
          300: '#d0b880',
          400: '#bc9a52',
          500: '#a67c3a',
          600: '#8a6230',
          700: '#6e4c27',
          800: '#573c20',
          900: '#45301c',
        },
        forest: {
          50: '#f0f7f0',
          100: '#dceedd',
          200: '#b8dcba',
          300: '#88c28c',
          400: '#56a45c',
          500: '#348740',
          600: '#276b33',
          700: '#1f552a',
          800: '#1a4423',
          900: '#15371d',
        },
        sky: {
          50: '#eff8ff',
          100: '#dbeffe',
          200: '#b8e0fd',
          300: '#84cafc',
          400: '#4aaef8',
          500: '#2093ee',
          600: '#1174cc',
          700: '#115da6',
          800: '#134e88',
          900: '#154271',
        },
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(16px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: 0, transform: 'translateX(16px)' },
          to: { opacity: 1, transform: 'translateX(0)' },
        },
      },
      backgroundImage: {
        grain:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
