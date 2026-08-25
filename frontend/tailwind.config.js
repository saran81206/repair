/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          900: '#064e3b',
        },
        sustainability: {
          light: '#f0fdf4',
          primary: '#059669',
          dark: '#0f172a',
          card: '#ffffff'
        }
      }
    },
  },
  plugins: [],
}
