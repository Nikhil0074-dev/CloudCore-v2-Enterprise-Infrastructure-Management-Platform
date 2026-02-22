/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cc: {
          bg:        "#080e18",
          surface:   "#0d1825",
          surface2:  "#132030",
          border:    "#1a2d44",
          "border-light": "#233d5a",
          accent:    "#0ea5e9",
          green:     "#34d399",
          muted:     "#4b6882",
          text:      "#e2e8f0",
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
    },
  },
  plugins: [],
};
