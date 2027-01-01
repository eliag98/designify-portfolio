/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        studio: {
          canvas: '#0B0B0F',
          card: '#14141A',
          modal: '#1A1A22',
          border: '#262630',
          borderHover: '#3F3F50',
          text: '#F4F4F6',
          muted: '#A1A1AA',
          tertiary: '#71717A',
        },
        accent: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-hover)',
        },
      },
    },
  },
  plugins: [],
};