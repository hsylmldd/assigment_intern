/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5fbff',
          100: '#e6f4ff',
          200: '#cce9ff',
          300: '#99d3ff',
          400: '#66bcff',
          500: '#339fff',
          600: '#007dff',
          700: '#0062cc',
          800: '#004a99',
          900: '#003366',
        },
      },
    },
  },
  plugins: [],
};