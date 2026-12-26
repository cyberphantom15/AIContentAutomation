/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bazaar: {
          navy: '#0B1424',
          surface: '#0F1C33',
          emerald: '#32D6A0',
        },
      },
    },
  },
  plugins: [],
};
