import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { fileURLToPath } from 'url'
import path from 'path'

const root = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/')

const twConfig = {
  content: [
    `${root}/index.html`,
    `${root}/src/**/*.{js,ts,jsx,tsx}`,
  ],
  safelist: [
    { pattern: /^(bg|text|border|ring|fill)-(koda-)/ },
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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [
        tailwindcss(twConfig),
        autoprefixer(),
      ],
    },
  },
})
