import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        brand: {
          50: '#fff0e5',
          100: '#ffd9bf',
          200: '#ffb380',
          300: '#ff8c40',
          400: '#ff6600',
          500: '#e65200',
          600: '#b33f00',
          700: '#802d00',
          800: '#4c1a00',
          900: '#190800',
        },
        muted: '#f6f6f6',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}

export default config
