/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}", "*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        board: '#8ca3a3',
        'board-light': '#dee3e6',
        'board-dark': '#556b78',
      }
    },
  },
  plugins: [],
}
