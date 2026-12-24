/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Chart-recorder paper and ink. Canvas code reads the same values from src/lib/theme.js.
      colors: {
        page:  '#e3ece3',
        sheet: '#f7faf4',
        rule:  '#c3d3c5',
        ink:   '#16233b',
        soft:  '#4a5a5e',
        pen:   '#c92a2a',
        blue:  { DEFAULT: '#1f4f8f', deep: '#17396b', mid: '#4274b5', pale: '#86a9d6' },
        lost:  '#a8380a',
        good:  '#1c6b45',
      },
      fontFamily: { sans: ['"Archivo Variable"', 'Archivo', 'Arial', 'sans-serif'] },
    },
  },
  plugins: [],
}
