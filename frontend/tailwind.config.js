/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf8f6',
          100: '#fbeee9',
          200: '#f6ddd3',
          300: '#ebc0b0',
          400: '#da9c85',
          500: '#c57457',
          600: '#b15a3e',
          700: '#944730',
          800: '#7a3c2a',
          900: '#643425',
          950: '#361a12',
        }
      }
    },
  },
  plugins: [],
}
