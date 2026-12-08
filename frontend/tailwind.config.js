/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primaryYellow: '#FFF21A',
        primaryBlack: '#171717',
        accentPurple: '#A66BFF',
        paper: '#FFFFFF',
        ink: '#171717',
        muted: '#777777',
      },
      letterSpacing: {
        tightest: '-0.04em',
        luxe: '0.22em',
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
      fontFamily: {
        display: ['"Playfall Display"', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
