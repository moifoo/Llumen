/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0d1f1a',
          light: '#163229',
          lighter: '#1e3d33'
        },
        acid: {
          DEFAULT: '#7fff00',
          dark: '#66cc00',
        },
        beige: {
          DEFAULT: '#f3f2ed'
        }
      },
      fontFamily: {
        bebas: ['"Bebas Neue"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
