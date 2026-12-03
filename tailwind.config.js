/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./projects/demo-app/src/**/*.{html,ts}",
    "./projects/ui-lib/src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      colors: {
        // Verde "portal" de Rick & Morty: sustituye al emerald genérico en toda la app
        portal: {
          200: '#d6f2ac',
          300: '#bfe97f',
          400: '#a5d95a',
          500: '#97ce4c',
          600: '#4a8412',
        },
      },
      fontFamily: {
        display: ['Bangers', 'Impact', 'sans-serif'],
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
