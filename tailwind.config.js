/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        planet1: 'var(--color-planet-1)',
        planet2: 'var(--color-planet-2)',
        planet3: 'var(--color-planet-3)',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
}
