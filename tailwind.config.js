/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  safelist: [
    { pattern: /^(bg|text|border|ring|fill)-(koda-)/ },
    { pattern: /^(bg|text|border|ring|fill)-(koda-)(navy|teal|coral|green|gray)/ },
  ],
  theme: {
    extend: {
      colors: {
        koda: {
          navy: '#11327A',
          teal: '#34B3D4',
          'teal-light': '#CCECF4',
          coral: '#EE8363',
          green: '#4BAC64',
          gray: '#5D6265',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

