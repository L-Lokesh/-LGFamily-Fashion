/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1C1C1C',
        paper: '#FFFFFF',
        cream: '#F8F7F4',
        sand: '#E8DED2',
        gold: '#B58A5A',
        graphite: '#292929',
        muted: '#777777',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        luxe: '0.22em',
      },
      boxShadow: {
        soft: '0 18px 60px -32px rgba(28, 28, 28, 0.35)',
        card: '0 24px 70px -40px rgba(28, 28, 28, 0.45)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-500px 0' },
          '100%': { backgroundPosition: '500px 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.6s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
