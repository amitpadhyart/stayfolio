/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F1ECE1',
        clay: '#E4D8C8',
        pine: { DEFAULT: '#1F3B33', dark: '#152922' },
        ink: '#22201C',
        amber: { DEFAULT: '#C1622D', dark: '#9C4A20' },
        teal: { DEFAULT: '#2F5D55', light: '#3F786D' },
        stone: '#B8AD9B',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      letterSpacing: { widest2: '0.25em' },
    },
  },
  plugins: [],
};
