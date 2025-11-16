/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#1b6b2b',
          greenDark: '#0f4e1e',
          orange: '#f26a21',
          pink: '#f4bfd1',
          purple: '#c59cd1'
        }
      }
    },
  },
  plugins: [],
}
